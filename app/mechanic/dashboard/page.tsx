'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { authService } from '@/lib/auth';
import { serviceApi, ServiceRecord, ServiceType } from '@/lib/services';
import ProtectedRoute from '@/components/ProtectedRoute';
import StatCard from '@/components/StatCard';
import ServiceRecordsTable from '@/components/ServiceRecordsTable';
import ServiceRecordDetailModal from '@/components/ServiceRecordDetailModal';
import QuickFilters, { FilterState } from '@/components/QuickFilters';
import { format, startOfToday, subDays, isAfter, isBefore } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

function MechanicDashboardContent() {
  const router = useRouter();
  const [selectedRecord, setSelectedRecord] = useState<ServiceRecord | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    dateRange: 'all',
    status: '',
    serviceTypeId: '',
  });

  // Fetch user data
  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => authService.getMe(),
    retry: false,
  });

  // Fetch service records
  const { data: serviceRecords = [], isLoading: recordsLoading, error: recordsError } = useQuery({
    queryKey: ['serviceRecords', 'mechanic'],
    queryFn: () => serviceApi.getServiceRecords(),
    retry: 1,
  });

  // Fetch service types for filter
  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => serviceApi.getServiceTypes(),
    retry: 1,
  });

  // Check if any filter is active
  const hasActiveFilters = useMemo(() => {
    return filters.dateRange !== 'all' || filters.status !== '' || filters.serviceTypeId !== '';
  }, [filters]);

  // Filter records
  const filteredRecords = useMemo(() => {
    let filtered = [...serviceRecords];

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let startDate: Date;
      switch (filters.dateRange) {
        case 'today':
          startDate = startOfToday();
          filtered = filtered.filter((r) => isAfter(new Date(r.startAt), startDate));
          break;
        case '7days':
          startDate = subDays(now, 7);
          filtered = filtered.filter((r) => isAfter(new Date(r.startAt), startDate));
          break;
        case '30days':
          startDate = subDays(now, 30);
          filtered = filtered.filter((r) => isAfter(new Date(r.startAt), startDate));
          break;
      }
    }

    // Status filter
    if (filters.status) {
      filtered = filtered.filter((r) => r.status === filters.status);
    }

    // Service type filter
    if (filters.serviceTypeId) {
      filtered = filtered.filter((r) => {
        const serviceTypeId = r.serviceType?.id || (r as any).serviceTypeId;
        return serviceTypeId === filters.serviceTypeId;
      });
    }

    return filtered.slice(0, 10); // Top 10
  }, [serviceRecords, filters]);

  // Calculate stats
  const stats = useMemo(() => {
    const today = startOfToday();
    const sevenDaysAgo = subDays(today, 7);

    const todayRecords = serviceRecords.filter((r) =>
      isAfter(new Date(r.startAt), today)
    );
    const openRecords = serviceRecords.filter(
      (r) => r.status === 'PENDING' || r.status === 'IN_PROGRESS'
    );
    const completedLast7Days = serviceRecords.filter(
      (r) => {
        if (r.status !== 'COMPLETED') return false;
        // Use endAt if available (when completed), otherwise use startAt
        const completionDate = r.endAt ? new Date(r.endAt) : new Date(r.startAt);
        return isAfter(completionDate, sevenDaysAgo) && !isAfter(completionDate, new Date());
      }
    );
    const completedWithDuration = completedLast7Days.filter((r) => r.durationMinutes);
    const avgDuration =
      completedWithDuration.length > 0
        ? Math.round(
            completedWithDuration.reduce((sum, r) => sum + (r.durationMinutes || 0), 0) /
              completedWithDuration.length
          )
        : 0;

    return {
      todayOpened: todayRecords.length,
      openJobs: openRecords.length,
      completedLast7Days: completedLast7Days.length,
      avgDuration,
    };
  }, [serviceRecords]);

  const handleLogout = () => {
    authService.logout();
    router.push('/');
  };

  const handleRowClick = async (record: ServiceRecord) => {
    try {
      const detail = await serviceApi.getServiceRecordById(record.id);
      setSelectedRecord(detail);
      setShowModal(true);
    } catch (error) {
      console.error('Detay yüklenemedi:', error);
      // Fallback to basic record
      setSelectedRecord(record);
      setShowModal(true);
    }
  };

  const mechanicName = user?.mechanic 
    ? `${user.mechanic.firstName} ${user.mechanic.lastName}`
    : 'Usta';

  if (recordsError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="bi bi-exclamation-triangle text-red-600 text-3xl"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Veri Yüklenemedi</h3>
            <p className="text-gray-600 mb-6">Endpoint bulunamadı veya bağlantı hatası oluştu.</p>
            <Button onClick={() => window.location.reload()}>Tekrar Dene</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                <i className="bi bi-tools text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Oto Tamir Yönetim</h1>
                <p className="text-sm text-gray-500 mt-0.5">Usta Paneli</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <i className="bi bi-person-circle text-gray-600 text-xl"></i>
                  <span className="hidden md:inline text-gray-700 font-medium">{mechanicName}</span>
                  <i className="bi bi-chevron-down text-gray-500"></i>
                </button>
                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-20">
                    <button
                      className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 flex items-center gap-2 disabled:opacity-50"
                      disabled
                    >
                      <i className="bi bi-person"></i>
                      Profil
                    </button>
                    <hr className="my-2" />
                    <button
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 flex items-center gap-2"
                      onClick={handleLogout}
                    >
                      <i className="bi bi-box-arrow-right"></i>
                      Çıkış
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Hoş geldin, {mechanicName}</h2>
              <p className="text-gray-600">Bugünkü işleri hızlıca yönet.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/mechanic/service-records/new">
                <Button className="flex items-center gap-2">
                  <i className="bi bi-plus-circle"></i>
                  Yeni Servis Kaydı
                </Button>
              </Link>
              <Link href="/mechanic/service-records">
                <Button variant="outline" className="flex items-center gap-2">
                  <i className="bi bi-list-ul"></i>
                  Servis Kayıtlarına Git
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Bugün Açılan Servis"
            value={stats.todayOpened}
            icon="bi-calendar2-check"
            color="info"
          />
          <StatCard
            title="Açık İşler"
            value={stats.openJobs}
            icon="bi-hourglass-split"
            color="warning"
          />
          <StatCard
            title="Tamamlanan (7 Gün)"
            value={stats.completedLast7Days}
            icon="bi-check2-circle"
            color="success"
          />
          <StatCard
            title="Ortalama Süre"
            value={stats.avgDuration > 0 ? `${stats.avgDuration} dk` : '–'}
            icon="bi-stopwatch"
            color="primary"
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Service Records Table */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <i className="bi bi-clock-history"></i>
                    Son Servis Kayıtları
                  </h3>
                  {recordsLoading && (
                    <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  )}
                </div>
              </div>
              <div className="p-6">
                {recordsLoading ? (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="mt-4 text-gray-600 font-medium">Yükleniyor...</p>
                  </div>
                ) : (
                  <ServiceRecordsTable
                    records={filteredRecords}
                    onRowClick={handleRowClick}
                    showMechanic={true}
                    showCustomer={true}
                    isFiltered={hasActiveFilters}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right: Quick Filters */}
          <div className="lg:col-span-1">
            <QuickFilters
              filters={filters}
              onFiltersChange={setFilters}
              serviceTypes={serviceTypes}
            />
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <ServiceRecordDetailModal
        record={selectedRecord}
        show={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedRecord(null);
        }}
      />
    </div>
  );
}

export default function MechanicDashboard() {
  return (
    <ProtectedRoute requiredRole="MECHANIC">
      <MechanicDashboardContent />
    </ProtectedRoute>
  );
}

'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { authService } from '@/lib/auth';
import { customerApi, serviceApi, Vehicle, ServiceRecord } from '@/lib/services';
import { Button } from '@/components/ui/button';
import ProtectedRoute from '@/components/ProtectedRoute';
import StatCard from '@/components/StatCard';
import ServiceRecordsTable from '@/components/ServiceRecordsTable';
import ServiceRecordDetailModal from '@/components/ServiceRecordDetailModal';
import QuickFilters, { FilterState } from '@/components/QuickFilters';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useToast } from '@/components/ToastProvider';
import { format, startOfToday, subDays, isAfter, isBefore, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';

function CustomerDashboardContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [selectedRecord, setSelectedRecord] = useState<ServiceRecord | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; plateNo: string } | null>(null);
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

  // Fetch vehicles
  const { data: vehicles = [], isLoading: vehiclesLoading, error: vehiclesError } = useQuery({
    queryKey: ['vehicles', 'customer'],
    queryFn: () => customerApi.getMyVehicles(),
    retry: 1,
  });

  // Fetch service records
  const { data: serviceRecords = [], isLoading: recordsLoading, error: recordsError } = useQuery({
    queryKey: ['serviceRecords', 'customer'],
    queryFn: () => customerApi.getMyServiceRecords(),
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
      filtered = filtered.filter((r) => r.serviceType.id === filters.serviceTypeId);
    }

    return filtered.slice(0, 10); // Top 10
  }, [serviceRecords, filters]);

  // Calculate stats
  const stats = useMemo(() => {
    const today = startOfToday();
    const thirtyDaysAgo = subDays(today, 30);

    const openRecords = serviceRecords.filter(
      (r) => r.status === 'PENDING' || r.status === 'IN_PROGRESS'
    );

    // Last service date
    const sortedRecords = [...serviceRecords].sort(
      (a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime()
    );
    const lastServiceDate = sortedRecords.length > 0 ? sortedRecords[0].startAt : null;

    // Total payments in last 30 days (based on payment date, not service start date)
    const totalPaid = serviceRecords.reduce((sum, record) => {
      return sum + record.payments
        .filter((payment) => {
          const paidDate = new Date(payment.paidAt);
          return isAfter(paidDate, thirtyDaysAgo) && !isAfter(paidDate, today);
        })
        .reduce((pSum, payment) => pSum + payment.amount, 0);
    }, 0);

    return {
      vehicleCount: vehicles.length,
      openServices: openRecords.length,
      lastServiceDate,
      totalPaidLast30Days: totalPaid,
    };
  }, [vehicles, serviceRecords]);

  const handleLogout = () => {
    authService.logout();
  };

  // Delete vehicle mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => customerApi.deleteMyVehicle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'customer'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords', 'customer'] });
      showToast('Araç başarıyla silindi', 'success');
      setDeleteConfirm(null);
    },
    onError: (error: any) => {
      let message = 'Araç silinirken bir hata oluştu';
      
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.response?.status === 400) {
        message = 'Bu aracın devam eden servis işlemleri bulunmaktadır. Aktif servis işlemleri tamamlanmadan araç silinemez.';
      } else if (error.response?.status === 403) {
        message = 'Bu araca erişim yetkiniz bulunmamaktadır.';
      } else if (error.response?.status === 404) {
        message = 'Araç bulunamadı.';
      }
      
      showToast(message, 'error');
    },
  });

  const handleDelete = (vehicle: Vehicle) => {
    setDeleteConfirm({ id: vehicle.id, plateNo: vehicle.plateNo });
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.id);
    }
  };

  const handleRowClick = async (record: ServiceRecord) => {
    try {
      const detail = await customerApi.getMyServiceRecordById(record.id);
      setSelectedRecord(detail);
      setShowModal(true);
    } catch (error) {
      console.error('Detay yüklenemedi:', error);
      // Fallback to basic record
      setSelectedRecord(record);
      setShowModal(true);
    }
  };

  if (recordsError || vehiclesError) {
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
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <i className="bi bi-speedometer2 text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Oto Tamir Yönetim Sistemi</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {user?.customer?.firstName} {user?.customer?.lastName}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2">
              <i className="bi bi-box-arrow-right"></i>
              Çıkış
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Empty State Warning */}
        {vehicles.length === 0 && !vehiclesLoading && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <i className="bi bi-exclamation-triangle text-yellow-600 text-2xl"></i>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-yellow-800 mb-2">Henüz aracın yok</h3>
                <p className="text-yellow-700 mb-4">
                  Servis kayıtlarını takip etmek için araç ekleyebilirsin.
                </p>
                <Link href="/customer/vehicles/new">
                  <Button className="bg-yellow-600 hover:bg-yellow-700 text-white">
                    <i className="bi bi-plus-circle me-2"></i>
                    Araç Ekle
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/customer/vehicles" className="block h-full">
            <StatCard
              title="Araç Sayım"
              value={stats.vehicleCount}
              icon="bi-car-front"
              color="info"
            />
          </Link>
          <StatCard
            title="Açık Servislerim"
            value={stats.openServices}
            icon="bi-hourglass-split"
            color="warning"
          />
          <StatCard
            title="Son Servis Tarihi"
            value={
              stats.lastServiceDate
                ? format(new Date(stats.lastServiceDate), 'dd MMM yyyy', { locale: tr })
                : '-'
            }
            icon="bi-calendar-check"
            color="primary"
          />
          <StatCard
            title="Toplam Ödenen (30 Gün)"
            value={`${stats.totalPaidLast30Days.toFixed(2)} TL`}
            icon="bi-currency-exchange"
            color="success"
          />
        </div>

        {/* Vehicles Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <i className="bi bi-car-front text-blue-600"></i>
              Araçlarım
            </h2>
            <Link href="/customer/vehicles/new">
              <Button className="flex items-center gap-2">
                <i className="bi bi-plus-circle"></i>
                Yeni Araç Ekle
              </Button>
            </Link>
          </div>

          {vehicles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              {vehicles.slice(0, 3).map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 group"
                >
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-white mb-1">
                          {vehicle.brand ? vehicle.brand.name : ''} {vehicle.model || ''}
                          {vehicle.year ? ` (${vehicle.year})` : ''}
                          {!vehicle.brand && !vehicle.model && vehicle.plateNo}
                        </h3>
                        <p className="text-blue-100 text-sm">Plaka: {vehicle.plateNo}</p>
                      </div>
                      <button
                        onClick={() => handleDelete(vehicle)}
                        className="p-2 hover:bg-white/20 rounded-lg text-white hover:text-red-200 transition-colors"
                        title="Aracı Sil"
                      >
                        <i className="bi bi-trash text-lg"></i>
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <Link href={`/customer/vehicles/${vehicle.id}`}>
                      <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                        <i className="bi bi-eye"></i>
                        Detaylar
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
          {vehicles.length > 3 && (
            <div className="text-center">
              <Link href="/customer/vehicles">
                <Button variant="outline" className="flex items-center gap-2 mx-auto">
                  <i className="bi bi-arrow-right"></i>
                  Tüm Araçları Gör ({vehicles.length})
                </Button>
              </Link>
            </div>
          )}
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
                    showMechanic={false}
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

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        show={!!deleteConfirm}
        title="Aracı Sil"
        message={`"${deleteConfirm?.plateNo}" plakalı aracı silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
        confirmText="Evet, Sil"
        cancelText="İptal"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm(null)}
        variant="danger"
      />
    </div>
  );
}

export default function CustomerDashboard() {
  return (
    <ProtectedRoute requiredRole="CUSTOMER">
      <CustomerDashboardContent />
    </ProtectedRoute>
  );
}

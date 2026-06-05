'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { customerApi, serviceApi, ServiceRecord, ServiceType } from '@/lib/services';
import ProtectedRoute from '@/components/ProtectedRoute';
import StatusBadge from '@/components/StatusBadge';
import DateRangeChips from '@/components/DateRangeChips';
import { format, startOfToday, subDays, isAfter } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

function CustomerServiceRecordsListContent() {
  const router = useRouter();
  const [dateRange, setDateRange] = useState<'today' | '7days' | '30days' | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>('');

  // Fetch service records
  const { data: serviceRecords = [], isLoading, error } = useQuery({
    queryKey: ['serviceRecords', 'customer'],
    queryFn: () => customerApi.getMyServiceRecords(),
    retry: 1,
  });

  // Fetch service types
  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => serviceApi.getServiceTypes(),
    retry: 1,
  });

  // Filter records
  const filteredRecords = useMemo(() => {
    let filtered = [...serviceRecords];

    // Date range filter
    if (dateRange !== 'all') {
      const now = new Date();
      let startDate: Date;
      switch (dateRange) {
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
    if (statusFilter) {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }

    // Service type filter
    if (serviceTypeFilter) {
      filtered = filtered.filter((r) => {
        const serviceTypeId = r.serviceType?.id || (r as any).serviceTypeId;
        return serviceTypeId === serviceTypeFilter;
      });
    }

    return filtered;
  }, [serviceRecords, dateRange, statusFilter, serviceTypeFilter]);

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="bi bi-exclamation-triangle text-red-500 text-3xl"></i>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Veri Yüklenemedi</h3>
          <p className="text-gray-600 mb-6">Endpoint bulunamadı veya bağlantı hatası oluştu.</p>
          <Button
            onClick={() => window.location.reload()}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Tekrar Dene
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Modern Header */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <i className="bi bi-clipboard-data text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-0">Servis Kayıtlarım</h1>
            </div>
            <Link href="/customer/dashboard">
              <Button variant="outline" className="flex items-center gap-2">
                <i className="bi bi-speedometer2"></i>
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <i className="bi bi-funnel text-blue-500"></i>
              Filtreler
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <i className="bi bi-calendar-range me-1 text-blue-500"></i>
                  Tarih Aralığı
                </label>
                <DateRangeChips value={dateRange} onChange={setDateRange} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <i className="bi bi-flag me-1 text-blue-500"></i>
                  Durum
                </label>
                <select
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">Tümü</option>
                  <option value="PENDING">Beklemede</option>
                  <option value="IN_PROGRESS">Devam Ediyor</option>
                  <option value="COMPLETED">Tamamlandı</option>
                  <option value="CANCELLED">İptal</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <i className="bi bi-tools me-1 text-blue-500"></i>
                  Servis Türü
                </label>
                <select
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  value={serviceTypeFilter}
                  onChange={(e) => setServiceTypeFilter(e.target.value)}
                >
                  <option value="">Tümü</option>
                  {serviceTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  className="w-full px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all flex items-center justify-center gap-2"
                  onClick={() => {
                    setDateRange('all');
                    setStatusFilter('');
                    setServiceTypeFilter('');
                  }}
                >
                  <i className="bi bi-x-circle"></i>
                  Temizle
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <i className="bi bi-list-ul text-blue-500"></i>
              Servis Kayıtlarım
            </h3>
            {isLoading && (
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            )}
          </div>
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">Yükleniyor...</p>
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                <i className="bi bi-inbox text-5xl text-gray-400 mb-4 block"></i>
                <p className="text-gray-600 font-medium text-lg">Henüz servis kaydınız bulunmuyor</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Tarih</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Plaka</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Marka-Model</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Usta</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Servis Türü</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Süre</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Durum</th>
                      <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((record) => (
                      <tr key={record.id} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                        <td className="py-4 px-4 text-gray-800 font-medium">
                          {format(new Date(record.startAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg font-semibold text-sm whitespace-nowrap inline-block">
                            {record.vehicle.plateNo}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-700">
                          {record.vehicle.brand ? `${record.vehicle.brand.name} ` : ''}
                          {record.vehicle.model || ''}
                          {record.vehicle.year ? (
                            <span className="text-gray-500 font-medium"> ({record.vehicle.year})</span>
                          ) : null}
                          {!record.vehicle.brand && !record.vehicle.model && !record.vehicle.year && (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-gray-800 font-medium">
                          {record.mechanic.firstName} {record.mechanic.lastName}
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg font-semibold text-sm">
                            {record.serviceType?.name || '-'}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-600">
                          {record.durationMinutes ? (
                            <span className="font-medium">{record.durationMinutes} dk</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <StatusBadge status={record.status} />
                        </td>
                        <td className="py-4 px-4">
                          <Link href={`/customer/service-records/${record.id}`}>
                            <button className="px-4 py-2 border-2 border-blue-300 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-all flex items-center gap-1">
                              <i className="bi bi-eye"></i>
                              Detay
                            </button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomerServiceRecordsListPage() {
  return (
    <ProtectedRoute requiredRole="CUSTOMER">
      <CustomerServiceRecordsListContent />
    </ProtectedRoute>
  );
}


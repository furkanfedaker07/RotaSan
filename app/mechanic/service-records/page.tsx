'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceApi, ServiceRecord, ServiceType, exportApi } from '@/lib/services';
import ProtectedRoute from '@/components/ProtectedRoute';
import StatusBadge from '@/components/StatusBadge';
import DateRangeChips from '@/components/DateRangeChips';
import { useToast } from '@/components/ToastProvider';
import ConfirmDialog from '@/components/ConfirmDialog';
import { format, startOfToday, subDays, isAfter, isBefore } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

function ServiceRecordsListContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [dateRange, setDateRange] = useState<'today' | '7days' | '30days' | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>('');
  const [plateNoSearch, setPlateNoSearch] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; plateNo: string } | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Fetch service records
  const { data: serviceRecords = [], isLoading, error } = useQuery({
    queryKey: ['serviceRecords', 'mechanic'],
    queryFn: async () => {
      const records = await serviceApi.getServiceRecords();
      // Debug: log first record to see structure
      if (records.length > 0) {
        console.log('Service Records Response (first record):', records[0]);
        console.log('Service Type in record:', records[0].serviceType);
      }
      return records;
    },
    retry: 1,
  });

  // Fallback service types (if backend fails)
  const FALLBACK_SERVICE_TYPES = [
    { id: 'fallback-1', name: 'Bakım' },
    { id: 'fallback-2', name: 'Periyodik Bakım' },
    { id: 'fallback-3', name: 'Yağ ve Filtre Değişimi' },
    { id: 'fallback-4', name: 'Fren Sistemi' },
    { id: 'fallback-5', name: 'Motor Tamiri' },
    { id: 'fallback-6', name: 'Elektrik / Elektronik' },
    { id: 'fallback-7', name: 'Klima' },
    { id: 'fallback-8', name: 'Lastik / Rot Balans' },
    { id: 'fallback-9', name: 'Kaporta' },
    { id: 'fallback-10', name: 'Boya' },
    { id: 'fallback-11', name: 'Ekspertiz / Kontrol' },
    { id: 'fallback-12', name: 'Diğer' },
  ];

  // Fetch service types
  const { data: serviceTypes = [], isLoading: serviceTypesLoading } = useQuery({
    queryKey: ['serviceTypes', 'filter'],
    queryFn: async () => {
      const types = await serviceApi.getServiceTypes();
      console.log('Service Types fetched:', types);
      return types;
    },
    retry: 1,
    refetchOnMount: true,
    staleTime: 0,
  });

  // Always show all service types - merge backend with fallback
  const displayServiceTypes = useMemo(() => {
    if (serviceTypes.length > 0) {
      // Create a map of backend service types by name (case-insensitive)
      const backendMap = new Map(serviceTypes.map(st => [st.name.toLowerCase(), st]));
      
      // Merge: use backend IDs when name matches, otherwise use fallback
      const merged = FALLBACK_SERVICE_TYPES.map(fallback => {
        const backendMatch = backendMap.get(fallback.name.toLowerCase());
        // Use backend type if found (has real ID), otherwise keep fallback
        return backendMatch ? backendMatch : fallback;
      });
      
      // Add any backend types that aren't in fallback list
      serviceTypes.forEach(backendType => {
        const exists = merged.some(m => 
          m.name.toLowerCase() === backendType.name.toLowerCase() || 
          (m.id && m.id === backendType.id)
        );
        if (!exists) {
          merged.push(backendType);
        }
      });
      
      return merged;
    }
    
    return FALLBACK_SERVICE_TYPES;
  }, [serviceTypes]);

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => serviceApi.deleteServiceRecord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRecords', 'mechanic'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords'] });
      showToast({
        type: 'success',
        title: 'Başarılı',
        message: 'Servis kaydı silindi',
      });
      setDeletingId(null);
    },
    onError: (error: any) => {
      console.error('Delete error:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Silme işlemi başarısız';
      showToast({
        type: 'danger',
        title: 'Hata',
        message: errorMessage,
      });
      setDeletingId(null);
    },
  });

  const handleDelete = (id: string, plateNo: string) => {
    setConfirmDelete({ id, plateNo });
  };

  const handleConfirmDelete = () => {
    if (confirmDelete) {
      setDeletingId(confirmDelete.id);
      deleteMutation.mutate(confirmDelete.id);
      setConfirmDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setConfirmDelete(null);
  };

  const handleExportAll = async () => {
    setIsExporting(true);
    try {
      await exportApi.exportAllTables();
      showToast({
        type: 'success',
        title: 'Başarılı',
        message: 'Tüm tablolar Excel dosyası olarak indirildi',
      });
    } catch (error: any) {
      console.error('Export error:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Export işlemi başarısız';
      showToast({
        type: 'danger',
        title: 'Hata',
        message: errorMessage,
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Create a map for service type names by ID (includes fallback types)
  const typeNameById = useMemo(() => {
    const map = new Map<string, string>();
    displayServiceTypes.forEach((type) => {
      map.set(type.id, type.name);
    });
    return map;
  }, [displayServiceTypes]);

  // Helper function to get service type name
  const getServiceTypeName = (record: ServiceRecord): string => {
    // Priority 1: record.serviceType?.name
    if (record.serviceType?.name) {
      return record.serviceType.name;
    }
    // Priority 2: record.serviceTypeName (if exists in future)
    if ((record as any).serviceTypeName) {
      return (record as any).serviceTypeName;
    }
    // Priority 3: record.serviceTypeId -> lookup in map
    if (record.serviceType?.id) {
      const name = typeNameById.get(record.serviceType.id);
      if (name) return name;
    }
    // Priority 4: record.serviceTypeId (direct)
    if ((record as any).serviceTypeId) {
      const name = typeNameById.get((record as any).serviceTypeId);
      if (name) return name;
    }
    // Fallback
    return '-';
  };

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
        // Check by ID first
        if (serviceTypeId === serviceTypeFilter) return true;
        // Also check if it matches by name (for fallback types)
        const serviceTypeName = r.serviceType?.name || getServiceTypeName(r);
        const filterType = displayServiceTypes.find(t => t.id === serviceTypeFilter);
        if (filterType && serviceTypeName.toLowerCase() === filterType.name.toLowerCase()) {
          return true;
        }
        return false;
      });
    }

    // Plate number search
    if (plateNoSearch) {
      filtered = filtered.filter((r) =>
        r.vehicle.plateNo.toLowerCase().includes(plateNoSearch.toLowerCase())
      );
    }

    return filtered;
  }, [serviceRecords, dateRange, statusFilter, serviceTypeFilter, plateNoSearch]);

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
              <h1 className="text-2xl font-bold text-gray-800 mb-0">Servis Kayıtları</h1>
            </div>
            <div className="flex gap-3">
              <Link href="/mechanic/dashboard">
                <Button variant="outline" className="flex items-center gap-2">
                  <i className="bi bi-speedometer2"></i>
                  Dashboard
                </Button>
              </Link>
              <Button
                variant="outline"
                className="flex items-center gap-2 border-green-300 text-green-600 hover:bg-green-50 hover:border-green-400"
                onClick={handleExportAll}
                disabled={isExporting}
              >
                {isExporting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    İndiriliyor...
                  </>
                ) : (
                  <>
                    <i className="bi bi-file-earmark-excel"></i>
                    Tüm Tabloları Excel'e Aktar
                  </>
                )}
              </Button>
              <Link href="/mechanic/service-records/new">
                <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 flex items-center gap-2">
                  <i className="bi bi-plus-circle"></i>
                  Yeni Servis Kaydı
                </Button>
              </Link>
            </div>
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all disabled:opacity-50"
                  value={serviceTypeFilter}
                  onChange={(e) => setServiceTypeFilter(e.target.value)}
                  disabled={serviceTypesLoading}
                >
                  <option value="">Tümü</option>
                  {serviceTypesLoading ? (
                    <option disabled>Yükleniyor...</option>
                  ) : (
                    displayServiceTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))
                  )}
                </select>
                {serviceTypesLoading && (
                  <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    Yükleniyor...
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <i className="bi bi-search me-1 text-blue-500"></i>
                  Plaka Ara
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <i className="bi bi-123 text-gray-400"></i>
                  </div>
                  <input
                    type="text"
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all uppercase"
                    placeholder="Plaka numarası..."
                    value={plateNoSearch}
                    onChange={(e) => setPlateNoSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-end">
                <button
                  className="w-full px-4 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all flex items-center justify-center gap-2"
                  onClick={() => {
                    setDateRange('all');
                    setStatusFilter('');
                    setServiceTypeFilter('');
                    setPlateNoSearch('');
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
              Servis Kayıtları Listesi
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
                <p className="text-gray-600 font-medium text-lg">Henüz servis kaydı bulunmuyor</p>
                <p className="text-gray-500 text-sm mt-2">Yeni bir servis kaydı oluşturmak için yukarıdaki butonu kullanın</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Tarih</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Plaka</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Marka-Model</th>
                      <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Müşteri</th>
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
                          {record.vehicle.customer.firstName}{' '}
                          {record.vehicle.customer.lastName}
                        </td>
                        <td className="py-4 px-4 text-gray-800 font-medium">
                          {record.mechanic?.firstName || ''} {record.mechanic?.lastName || ''}
                          {!record.mechanic?.firstName && !record.mechanic?.lastName && (
                            <span className="text-gray-400">–</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg font-semibold text-sm">
                            {getServiceTypeName(record)}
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
                          <div className="flex items-center justify-center gap-2">
                            <Link href={`/mechanic/service-records/${record.id}`}>
                              <button className="px-4 py-2 border-2 border-blue-300 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-all flex items-center gap-1">
                                <i className="bi bi-eye"></i>
                                Detay
                              </button>
                            </Link>
                            <button
                              className="px-4 py-2 border-2 border-red-300 text-red-600 font-semibold rounded-lg hover:bg-red-50 hover:border-red-400 transition-all flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                              onClick={() => handleDelete(record.id, record.vehicle.plateNo)}
                              disabled={deletingId === record.id}
                            >
                              {deletingId === record.id ? (
                                <>
                                  <span className="spinner-border spinner-border-sm" role="status"></span>
                                  Siliniyor...
                                </>
                              ) : (
                                <>
                                  <i className="bi bi-trash"></i>
                                  Sil
                                </>
                              )}
                            </button>
                          </div>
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

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        show={!!confirmDelete}
        title="Servis Kaydını Sil"
        message={`"${confirmDelete?.plateNo}" plakalı servis kaydını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`}
        confirmText="Evet, Sil"
        cancelText="İptal"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        variant="danger"
      />
    </div>
  );
}

export default function ServiceRecordsListPage() {
  return (
    <ProtectedRoute requiredRole="MECHANIC">
      <ServiceRecordsListContent />
    </ProtectedRoute>
  );
}



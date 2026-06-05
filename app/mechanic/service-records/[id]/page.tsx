'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { serviceApi, ServiceRecord, Part } from '@/lib/services';
import { authService } from '@/lib/auth';
import ProtectedRoute from '@/components/ProtectedRoute';
import StatusBadge from '@/components/StatusBadge';
import { useToast } from '@/components/ToastProvider';
import ConfirmDialog from '@/components/ConfirmDialog';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

function ServiceRecordDetailPageContent() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    description: '',
    status: 'PENDING' as 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED',
    endAt: '',
    brandName: '',
    model: '',
    year: '',
  });
  const [partForm, setPartForm] = useState({
    partName: '',
    quantity: '1',
    unitPrice: '',
  });
  const [userRole, setUserRole] = useState<'MECHANIC' | 'CUSTOMER' | null>(null);

  // Fetch service record
  const {
    data: record,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['serviceRecord', id],
    queryFn: () => serviceApi.getServiceRecordById(id),
    enabled: !!id,
    retry: 1,
  });

  // Fetch user role
  useEffect(() => {
    const role = authService.getRole();
    if (role === 'MECHANIC' || role === 'CUSTOMER') {
      setUserRole(role);
    }
  }, []);

  // Update form when record loads
  useEffect(() => {
    if (record) {
      console.log('Service Record loaded:', {
        vehicleId: record.vehicle.id,
        plateNo: record.vehicle.plateNo,
        brand: record.vehicle.brand?.name,
        model: record.vehicle.model,
        year: record.vehicle.year,
      });
      setFormData({
        description: record.description || '',
        status: record.status,
        endAt: record.endAt ? new Date(record.endAt).toISOString().slice(0, 16) : '',
        brandName: record.vehicle.brand?.name || '',
        model: record.vehicle.model || '',
        year: record.vehicle.year ? record.vehicle.year.toString() : '',
      });
    }
  }, [record]);

  // Create payment mutation
  const createPaymentMutation = useMutation({
    mutationFn: (data: { amount: number; method: 'CASH' | 'CREDIT_CARD' | 'BANK_TRANSFER'; note?: string }) =>
      serviceApi.createPayment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRecord', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords', 'mechanic'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords', 'customer'] });
    },
    onError: (error: any) => {
      console.error('Payment creation error:', error);
      // Don't show error toast for automatic payment creation
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: any) => serviceApi.updateServiceRecord(id, data),
    onSuccess: async (updatedData, variables) => {
      // If status is COMPLETED, check if we need to create automatic payment
      if (variables.status === 'COMPLETED' && record) {
        // Calculate totals from current record (before update)
        const totalParts = record.parts.reduce((sum, part) => sum + part.lineTotal, 0);
        const totalPayments = record.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const remaining = totalParts - totalPayments;
        
        // If there are parts and remaining amount > 0, create automatic payment
        if (totalParts > 0 && remaining > 0) {
          try {
            await createPaymentMutation.mutateAsync({
              amount: remaining,
              method: 'CASH',
              note: 'Otomatik ödeme (İş tamamlandı)',
            });
          } catch (error) {
            console.error('Failed to create automatic payment:', error);
          }
        }
      }
      
      queryClient.invalidateQueries({ queryKey: ['serviceRecord', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords', 'mechanic'] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords', 'customer'] });
      
      showToast({
        type: 'success',
        title: 'Başarılı',
        message: 'Servis kaydı güncellendi',
      });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Güncelleme başarısız';
      showToast({
        type: 'danger',
        title: 'Hata',
        message: errorMessage,
      });
    },
  });

  // Add part mutation
  const addPartMutation = useMutation({
    mutationFn: (data: any) => serviceApi.addPartToServiceRecord(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRecord', id] });
      // Reset form
      setPartForm({ 
        partName: '',
        quantity: '1', 
        unitPrice: ''
      });
      showToast({
        type: 'success',
        title: 'Başarılı',
        message: 'Parça eklendi',
      });
    },
    onError: (error: any) => {
      let errorMessage = error.response?.data?.error || error.response?.data?.message || 'Parça eklenemedi';
      
      // If validation errors exist, show detailed messages
      if (error.response?.data?.details && Array.isArray(error.response.data.details)) {
        const validationErrors = error.response.data.details
          .map((err: any) => `${err.path?.join('.') || 'field'}: ${err.message}`)
          .join(', ');
        errorMessage = validationErrors || errorMessage;
      }
      
      console.error('Add part error:', error.response?.data);
      showToast({
        type: 'danger',
        title: 'Hata',
        message: errorMessage,
      });
    },
  });

  // Remove part mutation
  const removePartMutation = useMutation({
    mutationFn: (lineId: string) => serviceApi.removePartFromServiceRecord(id, lineId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRecord', id] });
      showToast({
        type: 'success',
        title: 'Başarılı',
        message: 'Parça kaldırıldı',
      });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Parça kaldırılamadı';
      showToast({
        type: 'danger',
        title: 'Hata',
        message: errorMessage,
      });
    },
  });

  // Update vehicle mutation
  const updateVehicleMutation = useMutation({
    mutationFn: (data: { brandName?: string; model?: string | null }) => 
      serviceApi.updateVehicle(record!.vehicle.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRecord', id] });
      queryClient.invalidateQueries({ queryKey: ['serviceRecords', 'mechanic'] });
      showToast({
        type: 'success',
        title: 'Başarılı',
        message: 'Araç bilgileri güncellendi',
      });
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Güncelleme başarısız';
      showToast({
        type: 'danger',
        title: 'Hata',
        message: errorMessage,
      });
    },
  });

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prepare service record update data
    const serviceRecordData = {
      description: formData.description || undefined,
      status: formData.status,
      endAt: formData.endAt ? new Date(formData.endAt).toISOString() : undefined,
    };
    
    // Prepare vehicle update data if needed
    if (record) {
      const vehicleData: { brandName?: string; model?: string | null; year?: number | null } = {};
      const currentBrandName = record.vehicle.brand?.name || '';
      const currentModel = record.vehicle.model || '';
      const currentYear = record.vehicle.year || null;
      
      // Check if brand changed
      const trimmedBrandName = formData.brandName.trim();
      if (trimmedBrandName !== currentBrandName) {
        // Send undefined if empty, otherwise send the trimmed value
        vehicleData.brandName = trimmedBrandName ? trimmedBrandName : undefined;
      }
      
      // Check if model changed
      const trimmedModel = formData.model.trim();
      if (trimmedModel !== currentModel) {
        // Send null if empty, otherwise send the trimmed value
        vehicleData.model = trimmedModel ? trimmedModel : null;
      }
      
      // Check if year changed
      const yearValue = formData.year.trim() ? parseInt(formData.year.trim()) : null;
      if (yearValue !== currentYear) {
        vehicleData.year = yearValue;
      }
      
      // Update vehicle if there are changes
      if (Object.keys(vehicleData).length > 0) {
        // Update vehicle first
        updateVehicleMutation.mutate(vehicleData, {
          onSuccess: () => {
            // After vehicle update succeeds, update service record
            updateMutation.mutate(serviceRecordData);
          },
          onError: () => {
            // Even if vehicle update fails, still try to update service record
            updateMutation.mutate(serviceRecordData);
          },
        });
      } else {
        // No vehicle changes, just update service record
        updateMutation.mutate(serviceRecordData);
      }
    } else {
      updateMutation.mutate(serviceRecordData);
    }
  };

  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

  const handleFinishJob = () => {
    setShowFinishConfirm(true);
  };

  const confirmFinishJob = () => {
    const endAt = new Date().toISOString();
    updateMutation.mutate({
      status: 'COMPLETED',
      endAt,
    });
    setShowFinishConfirm(false);
  };

  const handleAddPart = () => {
    // Validation
    if (!partForm.partName || !partForm.partName.trim()) {
      showToast({
        type: 'warning',
        title: 'Uyarı',
        message: 'Parça adı zorunludur',
      });
      return;
    }

    const quantity = parseInt(partForm.quantity);
    if (!quantity || quantity < 1) {
      showToast({
        type: 'warning',
        title: 'Uyarı',
        message: 'Adet en az 1 olmalıdır',
      });
      return;
    }

    const unitPrice = parseFloat(partForm.unitPrice);
    if (!unitPrice || unitPrice <= 0) {
      showToast({
        type: 'warning',
        title: 'Uyarı',
        message: 'Birim fiyat 0\'dan büyük olmalıdır',
      });
      return;
    }

    const data = {
      partName: partForm.partName.trim(),
      quantity: quantity,
      unitPriceAtTime: unitPrice,
    };

    console.log('Adding part with data:', data);
    addPartMutation.mutate(data);
  };

  const [removingPartId, setRemovingPartId] = useState<string | null>(null);

  const handleRemovePart = (lineId: string) => {
    setRemovingPartId(lineId);
  };

  const confirmRemovePart = () => {
    if (removingPartId) {
      removePartMutation.mutate(removingPartId);
      setRemovingPartId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="bi bi-exclamation-triangle text-red-500 text-3xl"></i>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Servis Kaydı Bulunamadı</h3>
          <p className="text-gray-600 mb-6">Kayıt yüklenemedi veya erişim yetkiniz yok.</p>
          <Link href="/mechanic/service-records">
            <Button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
              <i className="bi bi-arrow-left me-2"></i>
              Listeye Dön
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalParts = record.parts.reduce((sum, part) => sum + part.lineTotal, 0);
  const totalPayments = record.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const remaining = totalParts - totalPayments;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Modern Header */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <i className="bi bi-wrench-adjustable text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 mb-0">Servis Kaydı Detayları</h1>
                <p className="text-sm text-gray-500 mb-0">
                  {record.vehicle.brand ? `${record.vehicle.brand.name} ` : ''}
                  {record.vehicle.model ? `${record.vehicle.model}` : ''}
                  {record.vehicle.year ? ` (${record.vehicle.year})` : ''}
                  {record.vehicle.model ? ' - ' : ''}
                  {record.vehicle.plateNo}
                </p>
              </div>
            </div>
            <Link href="/mechanic/service-records">
              <Button variant="outline" className="flex items-center gap-2">
                <i className="bi bi-arrow-left"></i>
                Listeye Dön
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Record Info */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              {/* Card Header with Gradient */}
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <i className="bi bi-clipboard-data text-white text-2xl"></i>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Servis Bilgileri</h2>
                    <p className="text-blue-100 text-lg font-medium">
                      {record.vehicle.customer.firstName} {record.vehicle.customer.lastName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <form onSubmit={handleUpdate} className="space-y-5">
                  {/* Info Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-xl p-4">
                      <label className="block text-sm font-semibold text-gray-600 mb-2">
                        <i className="bi bi-person me-1"></i>
                        Müşteri
                      </label>
                      <p className="text-gray-800 font-semibold text-base">
                        {record.vehicle.customer.firstName} {record.vehicle.customer.lastName}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <label className="block text-sm font-semibold text-gray-600 mb-2">
                        <i className="bi bi-tools me-1"></i>
                        Servis Türü
                      </label>
                      <p className="text-gray-800 font-semibold text-base">{record.serviceType?.name || 'Belirtilmemiş'}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <label className="block text-sm font-semibold text-gray-600 mb-2">
                        <i className="bi bi-person-badge me-1"></i>
                        Kaydı Açan Usta
                      </label>
                      <p className="text-gray-800 font-semibold text-base">
                        {record.mechanic?.firstName || ''} {record.mechanic?.lastName || ''}
                        {!record.mechanic?.firstName && !record.mechanic?.lastName && (
                          <span className="text-gray-400">Belirtilmemiş</span>
                        )}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <label className="block text-sm font-semibold text-gray-600 mb-2">
                        <i className="bi bi-calendar-event me-1"></i>
                        Başlangıç Tarihi
                      </label>
                      <p className="text-gray-800 font-semibold text-base">
                        {format(new Date(record.startAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                      </p>
                    </div>
                    <div>
                      <label className="block text-base font-semibold text-gray-700 mb-2">
                        <i className="bi bi-badge me-2 text-blue-500"></i>
                        Marka
                        <span className="ml-2 text-xs font-normal text-gray-500">(Opsiyonel)</span>
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        value={formData.brandName}
                        onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-base font-semibold text-gray-700 mb-2">
                        <i className="bi bi-tag me-2 text-blue-500"></i>
                        Araç Modeli
                        <span className="ml-2 text-xs font-normal text-gray-500">(Opsiyonel)</span>
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        value={formData.model}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-base font-semibold text-gray-700 mb-2">
                        <i className="bi bi-calendar3 me-2 text-blue-500"></i>
                        Model Yılı
                        <span className="ml-2 text-xs font-normal text-gray-500">(Opsiyonel)</span>
                      </label>
                      <input
                        type="number"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        min="1900"
                        max={new Date().getFullYear() + 1}
                        value={formData.year}
                        onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-base font-semibold text-gray-700 mb-2">
                        <i className="bi bi-flag me-2 text-blue-500"></i>
                        Durum
                      </label>
                      <select
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        value={formData.status}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            status: e.target.value as typeof formData.status,
                          })
                        }
                      >
                        <option value="PENDING">Beklemede</option>
                        <option value="IN_PROGRESS">Devam Ediyor</option>
                        <option value="COMPLETED">Tamamlandı</option>
                        <option value="CANCELLED">İptal</option>
                      </select>
                    </div>
                  </div>

                  {/* End Date */}
                  <div>
                    <label htmlFor="endAt" className="block text-base font-semibold text-gray-700 mb-2">
                      <i className="bi bi-calendar-check me-2 text-blue-500"></i>
                      Bitiş Tarihi
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <i className="bi bi-calendar text-gray-400"></i>
                      </div>
                      <input
                        type="datetime-local"
                        id="endAt"
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        value={formData.endAt}
                        onChange={(e) => setFormData({ ...formData, endAt: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label htmlFor="description" className="block text-base font-semibold text-gray-700 mb-2">
                      <i className="bi bi-file-text me-2 text-blue-500"></i>
                      Açıklama
                    </label>
                    <textarea
                      id="description"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                      rows={4}
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      placeholder="Yapılan işlemler hakkında notlar..."
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      disabled={updateMutation.isPending}
                    >
                      {updateMutation.isPending ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status"></span>
                          <span>Kaydediliyor...</span>
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle"></i>
                          <span>Güncelle</span>
                        </>
                      )}
                    </button>
                    {record.status !== 'COMPLETED' && (
                      <button
                        type="button"
                        className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                        onClick={handleFinishJob}
                        disabled={updateMutation.isPending}
                      >
                        <i className="bi bi-check2-circle"></i>
                        İşi Bitir
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* Parts Section */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              {/* Card Header */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <i className="bi bi-box-seam text-blue-500 text-xl"></i>
                  Kullanılan Parçalar
                </h3>
              </div>
              <div className="p-6">
                {/* Add Part Form - Only for MECHANIC */}
                {userRole === 'MECHANIC' && (
                  <div className="mb-6 bg-blue-50 rounded-xl p-5 border border-blue-200">
                    <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <i className="bi bi-plus-circle text-blue-500"></i>
                      Yeni Parça Ekle
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Parça Adı <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          value={partForm.partName}
                          onChange={(e) => setPartForm({ ...partForm, partName: e.target.value })}
                          placeholder="Örn: Yağ Filtresi, Fren Balatası"
                          disabled={addPartMutation.isPending}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Adet <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          min="1"
                          step="1"
                          value={partForm.quantity}
                          onChange={(e) => setPartForm({ ...partForm, quantity: e.target.value })}
                          placeholder="Adet"
                          disabled={addPartMutation.isPending}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Birim Fiyat (₺) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          step="0.01"
                          min="0.01"
                          value={partForm.unitPrice}
                          onChange={(e) => setPartForm({ ...partForm, unitPrice: e.target.value })}
                          placeholder="0.00"
                          disabled={addPartMutation.isPending}
                          required
                        />
                      </div>
                    </div>
                    <div className="mt-4">
                      <button
                        className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        onClick={handleAddPart}
                        disabled={!partForm.partName || !partForm.quantity || !partForm.unitPrice || addPartMutation.isPending}
                      >
                        {addPartMutation.isPending ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            <span>Ekleniyor...</span>
                          </>
                        ) : (
                          <>
                            <i className="bi bi-plus-circle"></i>
                            <span>Parça Ekle</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Parts List */}
                {record.parts.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-gray-200">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Parça Adı</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Adet</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Birim Fiyat</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Satır Toplam</th>
                          {userRole === 'MECHANIC' && <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">İşlem</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {record.parts.map((part) => (
                          <tr key={part.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="py-3 px-4 font-medium text-gray-800">{part.part.name}</td>
                            <td className="py-3 px-4 text-center text-gray-600">{part.quantity}</td>
                            <td className="py-3 px-4 text-right text-gray-600">₺{part.unitPriceAtTime.toFixed(2)}</td>
                            <td className="py-3 px-4 text-right font-semibold text-gray-800">₺{part.lineTotal.toFixed(2)}</td>
                            {userRole === 'MECHANIC' && (
                              <td className="py-3 px-4 text-center">
                                <button
                                  className="px-3 py-1.5 text-sm border-2 border-red-300 text-red-600 font-semibold rounded-lg hover:bg-red-50 hover:border-red-400 transition-all flex items-center gap-1"
                                  onClick={() => handleRemovePart(part.id)}
                                  disabled={removePartMutation.isPending}
                                >
                                  {removePartMutation.isPending ? (
                                    <span className="spinner-border spinner-border-sm" role="status"></span>
                                  ) : (
                                    <>
                                      <i className="bi bi-trash"></i>
                                      <span>Kaldır</span>
                                    </>
                                  )}
                                </button>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gradient-to-r from-blue-50 to-indigo-50 border-t-2 border-blue-200">
                          <td colSpan={userRole === 'MECHANIC' ? 3 : 3} className="py-4 px-4 text-right font-bold text-gray-800">
                            Genel Toplam:
                          </td>
                          <td className="py-4 px-4 text-right font-bold text-lg text-blue-600">₺{totalParts.toFixed(2)}</td>
                          {userRole === 'MECHANIC' && <td></td>}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
                    <i className="bi bi-inbox text-4xl text-gray-400 mb-3 block"></i>
                    <p className="text-gray-500 font-medium">Henüz parça eklenmemiş</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <i className="bi bi-info-circle text-blue-500 text-xl"></i>
                  Özet Bilgiler
                </h3>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-3">Durum</label>
                  <div>
                    <StatusBadge status={record.status} />
                  </div>
                </div>
                {record.endAt && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-3">
                      <i className="bi bi-calendar-check me-1"></i>
                      Bitiş
                    </label>
                    <p className="text-gray-800 font-semibold text-base">
                      {format(new Date(record.endAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                    </p>
                  </div>
                )}
                {record.durationMinutes && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-3">
                      <i className="bi bi-stopwatch me-1"></i>
                      Süre
                    </label>
                    <p className="text-gray-800 font-semibold text-base">{record.durationMinutes} dakika</p>
                  </div>
                )}
                {record.payments.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-3">
                      <i className="bi bi-cash-coin me-1"></i>
                      Toplam Ödenen
                    </label>
                    <p className="text-gray-800 font-bold text-xl">₺{totalPayments.toFixed(2)}</p>
                  </div>
                )}
                {remaining > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-yellow-700 mb-3">
                      <i className="bi bi-exclamation-triangle me-1"></i>
                      Kalan
                    </label>
                    <p className="text-yellow-800 font-bold text-xl">₺{remaining.toFixed(2)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Payments */}
            {record.payments.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                  <i className="bi bi-credit-card text-blue-500 text-xl"></i>
                  Ödemeler
                </h3>
              </div>
                <div className="p-6 space-y-3">
                  {record.payments.map((payment) => (
                    <div key={payment.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-gray-800 text-lg">₺{payment.amount.toFixed(2)}</span>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold">
                          {payment.method === 'CASH'
                            ? 'Nakit'
                            : payment.method === 'CREDIT_CARD'
                            ? 'Kredi Kartı'
                            : 'Banka Transferi'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                        <i className="bi bi-calendar me-1"></i>
                        {format(new Date(payment.paidAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                      </p>
                      {payment.note && (
                        <p className="text-sm text-gray-600 mt-2 italic">"{payment.note}"</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Finish Job Dialog */}
      <ConfirmDialog
        show={showFinishConfirm}
        title="İşi Bitir"
        message="Bu servis kaydını tamamlandı olarak işaretlemek istediğinizden emin misiniz? Bu işlem geri alınamaz."
        confirmText="Evet, Bitir"
        cancelText="İptal"
        onConfirm={confirmFinishJob}
        onCancel={() => setShowFinishConfirm(false)}
        variant="warning"
      />

      {/* Confirm Remove Part Dialog */}
      <ConfirmDialog
        show={!!removingPartId}
        title="Parçayı Kaldır"
        message="Bu parçayı kaldırmak istediğinizden emin misiniz? Bu işlem geri alınamaz."
        confirmText="Evet, Kaldır"
        cancelText="İptal"
        onConfirm={confirmRemovePart}
        onCancel={() => setRemovingPartId(null)}
        variant="danger"
      />
    </div>
  );
}

export default function ServiceRecordDetailPage() {
  return (
    <ProtectedRoute requiredRole="MECHANIC">
      <ServiceRecordDetailPageContent />
    </ProtectedRoute>
  );
}

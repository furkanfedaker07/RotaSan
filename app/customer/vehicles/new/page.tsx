'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { customerApi } from '@/lib/services';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Button } from '@/components/ui/button';

function NewVehiclePageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    plateNo: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [backendError, setBackendError] = useState<string>('');

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => {
      console.log('Creating vehicle with payload:', data);
      return customerApi.createMyVehicle(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'customer'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
      router.push('/customer/dashboard');
    },
    onError: (error: any) => {
      console.error('Vehicle creation error:', error);
      console.error('Error response:', error.response?.data);
      
      // Show validation errors if any
      if (error.response?.data?.details) {
        const validationErrors: Record<string, string> = {};
        error.response.data.details.forEach((detail: any) => {
          const field = detail.path?.[0] || 'general';
          validationErrors[field] = detail.message || 'Geçersiz değer';
        });
        setErrors(validationErrors);
        
        // Set a general error message if there are validation errors
        const errorMessages = error.response.data.details.map((d: any) => d.message).join(', ');
        setBackendError(`Doğrulama hatası: ${errorMessages}`);
      } else {
        const errorMessage =
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          'Araç eklenemedi';
        setBackendError(errorMessage);
      }
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.plateNo.trim()) {
      newErrors.plateNo = 'Araç plakası zorunludur';
    }

    setErrors(newErrors);
    setBackendError('');
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload: any = {
      plateNo: formData.plateNo.trim().toUpperCase(),
    };

    console.log('Submitting payload:', payload);
    createMutation.mutate(payload);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Modern Header */}
      <nav className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <i className="bi bi-car-front text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-0">Yeni Araç Ekle</h1>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/customer/dashboard')}
              className="flex items-center gap-2"
            >
              <i className="bi bi-arrow-left"></i>
              Dashboard'a Dön
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Modern Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Card Header with Gradient */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-6 py-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <i className="bi bi-plus-circle text-white text-2xl"></i>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Araç Bilgileri</h2>
                  <p className="text-blue-100 text-sm">Plaka bilgisini girerek hızlıca araç ekleyebilirsin</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {backendError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <i className="bi bi-exclamation-triangle-fill text-red-500 text-xl mt-0.5"></i>
                  <div className="flex-1">
                    <p className="text-red-800 font-medium mb-1">Hata</p>
                    <p className="text-red-700 text-sm">{backendError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Plate Number - Modern Input */}
                <div>
                  <label htmlFor="plateNo" className="block text-sm font-semibold text-gray-700 mb-2">
                    <i className="bi bi-123 me-2 text-blue-500"></i>
                    Plaka Numarası <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <i className="bi bi-car-front text-gray-400 text-xl"></i>
                    </div>
                    <input
                      type="text"
                      id="plateNo"
                      className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-lg font-semibold tracking-wider ${
                        errors.plateNo
                          ? 'border-red-300 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      placeholder="34 ABC 123"
                      value={formData.plateNo}
                      onChange={(e) => {
                        setFormData({ ...formData, plateNo: e.target.value.toUpperCase() });
                        setErrors({ ...errors, plateNo: '' });
                        setBackendError('');
                      }}
                      required
                    />
                  </div>
                  {errors.plateNo && (
                    <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                      <i className="bi bi-exclamation-circle"></i>
                      {errors.plateNo}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                    <i className="bi bi-info-circle"></i>
                    Plaka numarası otomatik olarak büyük harfe dönüştürülür
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status"></span>
                        <span>Kaydediliyor...</span>
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle"></i>
                        <span>Araç Ekle</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all flex items-center gap-2"
                    onClick={() => router.push('/customer/dashboard')}
                  >
                    <i className="bi bi-x-circle"></i>
                    İptal
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Help Card */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <i className="bi bi-lightbulb text-blue-500 text-xl mt-0.5"></i>
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">İpucu</p>
                <p className="text-sm text-blue-700">
                  Araç ekledikten sonra servis kayıtlarını takip edebilir ve geçmiş işlemleri görüntüleyebilirsin.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewVehiclePage() {
  return (
    <ProtectedRoute requiredRole="CUSTOMER">
      <NewVehiclePageContent />
    </ProtectedRoute>
  );
}


'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { customerApi, Vehicle } from '@/lib/services';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Button } from '@/components/ui/button';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useToast } from '@/components/ToastProvider';

function VehiclesPageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; plateNo: string } | null>(null);

  // Fetch vehicles
  const { data: vehicles = [], isLoading, error } = useQuery({
    queryKey: ['vehicles', 'customer'],
    queryFn: () => customerApi.getMyVehicles(),
    retry: 1,
  });

  // Delete vehicle mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => customerApi.deleteMyVehicle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'customer'] });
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="bi bi-exclamation-triangle text-red-600 text-3xl"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Hata</h3>
            <p className="text-gray-600 mb-6">Araçlar yüklenirken bir hata oluştu.</p>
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
                <i className="bi bi-car-front text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Araçlarım</h1>
                {vehicles.length > 0 && (
                  <p className="text-sm text-gray-500 mt-0.5">Toplam {vehicles.length} Araç</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/customer/vehicles/new">
                <Button className="flex items-center gap-2">
                  <i className="bi bi-plus-circle"></i>
                  Yeni Araç Ekle
                </Button>
              </Link>
              <Link href="/customer/dashboard">
                <Button variant="outline" className="flex items-center gap-2">
                  <i className="bi bi-arrow-left"></i>
                  Geri Dön
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {vehicles.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="bi bi-car-front text-blue-600 text-4xl"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Henüz aracın yok</h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Servis kayıtlarını takip etmek için araç ekleyebilirsin.
            </p>
            <Link href="/customer/vehicles/new">
              <Button size="lg" className="flex items-center gap-2 mx-auto">
                <i className="bi bi-plus-circle"></i>
                İlk Aracını Ekle
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 group"
              >
                {/* Card Header with Gradient */}
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-1">
                        {vehicle.brand ? vehicle.brand.name : ''} {vehicle.model || ''}
                        {vehicle.year ? ` (${vehicle.year})` : ''}
                        {!vehicle.brand && !vehicle.model && vehicle.plateNo}
                      </h3>
                      <p className="text-blue-100 text-sm font-medium">Plaka: {vehicle.plateNo}</p>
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

                {/* Card Body */}
                <div className="p-6">
                  <div className="space-y-4">
                    {vehicle.brand && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <i className="bi bi-award text-blue-600"></i>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Marka</p>
                          <p className="text-gray-800 font-semibold">{vehicle.brand.name}</p>
                        </div>
                      </div>
                    )}
                    {vehicle.model && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <i className="bi bi-tag text-indigo-600"></i>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Model</p>
                          <p className="text-gray-800 font-semibold">{vehicle.model}</p>
                        </div>
                      </div>
                    )}
                    {vehicle.year && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <i className="bi bi-calendar3 text-purple-600"></i>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Yıl</p>
                          <p className="text-gray-800 font-semibold">{vehicle.year}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <Link href={`/customer/vehicles/${vehicle.id}`}>
                      <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                        <i className="bi bi-eye"></i>
                        Detayları Gör
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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

export default function VehiclesPage() {
  return (
    <ProtectedRoute requiredRole="CUSTOMER">
      <VehiclesPageContent />
    </ProtectedRoute>
  );
}

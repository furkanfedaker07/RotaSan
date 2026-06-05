'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { customerApi, Vehicle, ServiceRecord } from '@/lib/services';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import ProtectedRoute from '@/components/ProtectedRoute';
import StatusBadge from '@/components/StatusBadge';

function VehicleDetailPageContent() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [serviceRecords, setServiceRecords] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [vehicleData, recordsData] = await Promise.all([
          customerApi.getMyVehicles().then(vehicles => vehicles.find(v => v.id === id)),
          customerApi.getMyServiceRecords().then(records => records.filter(r => r.vehicle.id === id)),
        ]);
        if (vehicleData) {
          setVehicle(vehicleData);
        }
        setServiceRecords(recordsData);
      } catch (error) {
        console.error('Error loading vehicle:', error);
        router.push('/customer/dashboard');
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      loadData();
    }
  }, [id, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="bi bi-exclamation-triangle text-red-600 text-3xl"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Araç Bulunamadı</h3>
            <p className="text-gray-600 mb-6">Araç bilgileri yüklenemedi.</p>
            <Link href="/customer/dashboard">
              <Button className="w-full">Geri Dön</Button>
            </Link>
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
              <Link href="/customer/dashboard">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <i className="bi bi-arrow-left"></i>
                  Geri Dön
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <i className="bi bi-car-front text-white text-xl"></i>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Araç Detayları</h1>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {vehicle.brand?.name || ''} {vehicle.model || ''}
                    {vehicle.year ? ` (${vehicle.year})` : ''} - {vehicle.plateNo}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Vehicle Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-6">
          {/* Card Header with Gradient */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <i className="bi bi-car-front text-white text-2xl"></i>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Araç Bilgileri</h2>
                <p className="text-blue-100 text-lg font-medium">
                  {vehicle.brand?.name || ''} {vehicle.model || ''}
                  {vehicle.year ? ` (${vehicle.year})` : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="bi bi-123 text-blue-600"></i>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium">Plaka</p>
                    <p className="text-gray-800 font-bold text-lg">{vehicle.plateNo}</p>
                  </div>
                </div>
              </div>
              {vehicle.brand && (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <i className="bi bi-award text-indigo-600"></i>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Marka</p>
                      <p className="text-gray-800 font-bold text-lg">{vehicle.brand.name}</p>
                    </div>
                  </div>
                </div>
              )}
              {vehicle.model && (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <i className="bi bi-tag text-purple-600"></i>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Model</p>
                      <p className="text-gray-800 font-bold text-lg">{vehicle.model}</p>
                    </div>
                  </div>
                </div>
              )}
              {vehicle.year && (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                      <i className="bi bi-calendar3 text-pink-600"></i>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Yıl</p>
                      <p className="text-gray-800 font-bold text-lg">{vehicle.year}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Service History Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <i className="bi bi-clock-history text-blue-600"></i>
              Servis Geçmişi
            </h2>
            {serviceRecords.length > 0 && (
              <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold text-sm">
                {serviceRecords.length} Kayıt
              </span>
            )}
          </div>

          {serviceRecords.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="bi bi-inbox text-gray-400 text-4xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Henüz Servis Kaydı Yok</h3>
              <p className="text-gray-600">Bu araç için henüz servis kaydı bulunmuyor.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {serviceRecords.map((record) => (
                <div
                  key={record.id}
                  className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300"
                >
                  {/* Card Header with Gradient */}
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                          <i className="bi bi-tools text-white text-xl"></i>
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">
                            {record.serviceType?.name || 'Belirtilmemiş'}
                          </h3>
                          <p className="text-green-100 text-sm">
                            Usta: {record.mechanic.firstName} {record.mechanic.lastName}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={record.status} />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                        <div className="flex items-center gap-2 mb-2">
                          <i className="bi bi-calendar-event text-blue-500"></i>
                          <p className="text-xs text-gray-500 font-medium">Başlangıç</p>
                        </div>
                        <p className="text-gray-800 font-semibold">
                          {format(new Date(record.startAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                        </p>
                      </div>
                      {record.endAt && (
                        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                          <div className="flex items-center gap-2 mb-2">
                            <i className="bi bi-calendar-check text-green-500"></i>
                            <p className="text-xs text-gray-500 font-medium">Bitiş</p>
                          </div>
                          <p className="text-gray-800 font-semibold">
                            {format(new Date(record.endAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                          </p>
                        </div>
                      )}
                      {record.durationMinutes && (
                        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                          <div className="flex items-center gap-2 mb-2">
                            <i className="bi bi-clock text-purple-500"></i>
                            <p className="text-xs text-gray-500 font-medium">Süre</p>
                          </div>
                          <p className="text-gray-800 font-semibold">{record.durationMinutes} dakika</p>
                        </div>
                      )}
                    </div>
                    {record.description && (
                      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <i className="bi bi-file-text text-blue-500"></i>
                          <p className="text-xs text-gray-600 font-medium">Açıklama</p>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{record.description}</p>
                      </div>
                    )}
                    <Link href={`/customer/service-records/${record.id}`}>
                      <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                        <i className="bi bi-eye"></i>
                        Detayları Gör
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VehicleDetailPage() {
  return (
    <ProtectedRoute requiredRole="CUSTOMER">
      <VehicleDetailPageContent />
    </ProtectedRoute>
  );
}

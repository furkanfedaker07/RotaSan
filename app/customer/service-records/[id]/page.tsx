'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { customerApi, ServiceRecord } from '@/lib/services';
import ProtectedRoute from '@/components/ProtectedRoute';
import StatusBadge from '@/components/StatusBadge';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';

function CustomerServiceRecordDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // Fetch service record
  const {
    data: record,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['serviceRecord', 'customer', id],
    queryFn: () => customerApi.getMyServiceRecordById(id),
    enabled: !!id,
    retry: 1,
  });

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

  if (error || !record) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="bi bi-exclamation-triangle text-red-600 text-3xl"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Servis Kaydı Bulunamadı</h3>
            <p className="text-gray-600 mb-6">Kayıt yüklenemedi veya erişim yetkiniz yok.</p>
            <Link href="/customer/service-records">
              <Button className="w-full">Listeye Dön</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalParts = record.parts.reduce((sum, part) => sum + part.lineTotal, 0);
  const totalPayments = record.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const remaining = totalParts - totalPayments;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <i className="bi bi-clipboard-data text-white text-xl"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Servis Kaydı Detayları</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {record.vehicle.brand?.name || ''} {record.vehicle.model || ''}
                  {record.vehicle.year ? ` (${record.vehicle.year})` : ''} - {record.vehicle.plateNo}
                </p>
              </div>
            </div>
            <Link href="/customer/service-records">
              <Button variant="outline" className="flex items-center gap-2">
                <i className="bi bi-arrow-left"></i>
                Listeye Dön
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Record Info */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              {/* Card Header with Gradient */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <i className="bi bi-car-front text-white text-2xl"></i>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-1">
                      {record.vehicle.brand?.name || ''} {record.vehicle.model || ''}
                      {record.vehicle.year ? ` (${record.vehicle.year})` : ''}
                    </h2>
                    <p className="text-blue-100 text-lg font-medium">{record.vehicle.plateNo}</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {/* Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                      <i className="bi bi-tools text-blue-500"></i>
                      Servis Türü
                    </label>
                    <p className="text-gray-800 font-semibold text-lg">{record.serviceType?.name || 'Belirtilmemiş'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                      <i className="bi bi-person-badge text-blue-500"></i>
                      Usta
                    </label>
                    <p className="text-gray-800 font-semibold text-lg">
                      {record.mechanic.firstName} {record.mechanic.lastName}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                      <i className="bi bi-flag text-blue-500"></i>
                      Durum
                    </label>
                    <div className="mt-1">
                      <StatusBadge status={record.status} />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                      <i className="bi bi-calendar-event text-blue-500"></i>
                      Başlangıç Tarihi
                    </label>
                    <p className="text-gray-800 font-semibold text-lg">
                      {format(new Date(record.startAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                    </p>
                  </div>
                  {record.endAt && (
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                      <label className="block text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                        <i className="bi bi-calendar-check text-blue-500"></i>
                        Bitiş Tarihi
                      </label>
                      <p className="text-gray-800 font-semibold text-lg">
                        {format(new Date(record.endAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                      </p>
                    </div>
                  )}
                  {record.durationMinutes && (
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                      <label className="block text-sm font-semibold text-gray-600 mb-2 flex items-center gap-2">
                        <i className="bi bi-clock text-blue-500"></i>
                        Süre
                      </label>
                      <p className="text-gray-800 font-semibold text-lg">{record.durationMinutes} dakika</p>
                    </div>
                  )}
                </div>

                {record.description && (
                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <i className="bi bi-file-text text-blue-500"></i>
                      Açıklama
                    </label>
                    <p className="text-gray-700 leading-relaxed">{record.description}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Parts Section */}
            {record.parts.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <i className="bi bi-box-seam"></i>
                    Kullanılan Parçalar
                  </h3>
                </div>
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Parça</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Adet</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Birim Fiyat</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Toplam</th>
                        </tr>
                      </thead>
                      <tbody>
                        {record.parts.map((part) => (
                          <tr key={part.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-4 text-gray-800 font-medium">{part.part.name}</td>
                            <td className="py-4 px-4 text-center text-gray-700">{part.quantity}</td>
                            <td className="py-4 px-4 text-right text-gray-700">{part.unitPriceAtTime.toFixed(2)} TL</td>
                            <td className="py-4 px-4 text-right text-gray-800 font-semibold">{part.lineTotal.toFixed(2)} TL</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-50 border-t-2 border-gray-300">
                          <td colSpan={3} className="py-4 px-4 text-right font-bold text-gray-800">Toplam</td>
                          <td className="py-4 px-4 text-right font-bold text-lg text-gray-900">{totalParts.toFixed(2)} TL</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Payments Section */}
            {record.payments.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-pink-600 px-6 py-4">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <i className="bi bi-credit-card"></i>
                    Ödemeler
                  </h3>
                </div>
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Tarih</th>
                          <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Tutar</th>
                          <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Yöntem</th>
                          {record.payments.some((p) => p.note) && (
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Not</th>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {record.payments.map((payment) => (
                          <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-4 text-gray-800 font-medium">
                              {format(new Date(payment.paidAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                            </td>
                            <td className="py-4 px-4 text-right text-gray-800 font-semibold">{payment.amount.toFixed(2)} TL</td>
                            <td className="py-4 px-4 text-center">
                              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                                {payment.method === 'CASH'
                                  ? 'Nakit'
                                  : payment.method === 'CREDIT_CARD'
                                  ? 'Kredi Kartı'
                                  : 'Banka Transferi'}
                              </span>
                            </td>
                            {record.payments.some((p) => p.note) && (
                              <td className="py-4 px-4 text-gray-600">{payment.note || '-'}</td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-50 border-t-2 border-gray-300">
                          <td className="py-4 px-4 font-bold text-gray-800">Toplam Ödenen</td>
                          <td className="py-4 px-4 text-right font-bold text-lg text-gray-900">{totalPayments.toFixed(2)} TL</td>
                          <td colSpan={record.payments.some((p) => p.note) ? 2 : 1} className="py-4 px-4 text-right">
                            {remaining > 0 && (
                              <span className="text-orange-600 font-semibold">
                                Kalan: {remaining.toFixed(2)} TL
                              </span>
                            )}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-24">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <i className="bi bi-info-circle"></i>
                  Özet Bilgiler
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Durum</label>
                  <div>
                    <StatusBadge status={record.status} />
                  </div>
                </div>
                {record.endAt && (
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Bitiş</label>
                    <p className="text-gray-800 font-semibold">
                      {format(new Date(record.endAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                    </p>
                  </div>
                )}
                {record.durationMinutes && (
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Süre</label>
                    <p className="text-gray-800 font-semibold">{record.durationMinutes} dakika</p>
                  </div>
                )}
                {record.parts.length > 0 && (
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Parça Toplamı</label>
                    <p className="text-gray-800 font-semibold text-lg">{totalParts.toFixed(2)} TL</p>
                  </div>
                )}
                {record.payments.length > 0 && (
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <label className="block text-sm font-semibold text-gray-600 mb-2">Toplam Ödenen</label>
                    <p className="text-gray-800 font-semibold text-lg">{totalPayments.toFixed(2)} TL</p>
                  </div>
                )}
                {remaining > 0 && (
                  <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 border border-orange-200">
                    <label className="block text-sm font-semibold text-orange-700 mb-2">Kalan</label>
                    <p className="text-orange-700 font-semibold text-lg">{remaining.toFixed(2)} TL</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomerServiceRecordDetailPage() {
  return (
    <ProtectedRoute requiredRole="CUSTOMER">
      <CustomerServiceRecordDetailPageContent />
    </ProtectedRoute>
  );
}

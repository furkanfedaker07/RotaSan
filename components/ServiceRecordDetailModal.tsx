'use client';

import { ServiceRecord } from '@/lib/services';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import StatusBadge from './StatusBadge';
import { Button } from '@/components/ui/button';

interface ServiceRecordDetailModalProps {
  record: ServiceRecord | null;
  show: boolean;
  onClose: () => void;
}

export default function ServiceRecordDetailModal({ record, show, onClose }: ServiceRecordDetailModalProps) {
  if (!record || !show) return null;

  const totalParts = record.parts.reduce((sum, part) => sum + part.lineTotal, 0);
  const totalPayments = record.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const remaining = totalParts - totalPayments;

  const getPaymentMethodLabel = (method: string) => {
    const methods = {
      CASH: 'Nakit',
      CREDIT_CARD: 'Kredi Kartı',
      BANK_TRANSFER: 'Banka Transferi',
    };
    return methods[method as keyof typeof methods] || method;
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[1040] bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div
        className="fixed inset-0 z-[1050] flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none p-4"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-4xl mx-auto my-6"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Content */}
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
            {/* Header with Gradient */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <i className="bi bi-clipboard-data text-white text-2xl"></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-white mb-1 truncate">
                      Servis Kaydı Detayları
                    </h3>
                    <p className="text-blue-100 text-sm truncate">
                      {record.vehicle.brand ? `${record.vehicle.brand.name} ` : ''}
                      {record.vehicle.model ? `${record.vehicle.model}` : ''}
                      {record.vehicle.year ? ` (${record.vehicle.year})` : ''}
                      {record.vehicle.model ? ' - ' : ''}
                      {record.vehicle.plateNo}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="ml-4 p-2 hover:bg-white/20 rounded-lg text-white transition-colors"
                  aria-label="Kapat"
                >
                  <i className="bi bi-x-lg text-xl"></i>
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {/* Basic Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <i className="bi bi-123 text-blue-500"></i>
                    <label className="text-sm font-semibold text-gray-600">Plaka</label>
                  </div>
                  <p className="text-gray-800 font-bold text-lg">{record.vehicle.plateNo}</p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <i className="bi bi-flag text-blue-500"></i>
                    <label className="text-sm font-semibold text-gray-600">Durum</label>
                  </div>
                  <div>
                    <StatusBadge status={record.status} />
                  </div>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <i className="bi bi-person-badge text-orange-500"></i>
                    <label className="text-sm font-semibold text-gray-600">Kaydı Açan Usta</label>
                  </div>
                  <p className="text-gray-800 font-semibold">
                    {record.mechanic?.firstName || ''} {record.mechanic?.lastName || ''}
                    {!record.mechanic?.firstName && !record.mechanic?.lastName && (
                      <span className="text-gray-400">Belirtilmemiş</span>
                    )}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <i className="bi bi-calendar-event text-blue-500"></i>
                    <label className="text-sm font-semibold text-gray-600">Başlangıç</label>
                  </div>
                  <p className="text-gray-800 font-semibold">
                    {format(new Date(record.startAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                  </p>
                </div>
                {record.endAt && (
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <i className="bi bi-calendar-check text-green-500"></i>
                      <label className="text-sm font-semibold text-gray-600">Bitiş</label>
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
                      <label className="text-sm font-semibold text-gray-600">Süre</label>
                    </div>
                    <p className="text-gray-800 font-semibold">{record.durationMinutes} dakika</p>
                  </div>
                )}
              </div>

              {/* Description */}
              {record.description && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <i className="bi bi-file-text text-blue-500"></i>
                    <label className="text-sm font-semibold text-gray-700">Açıklama</label>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{record.description}</p>
                </div>
              )}

              {/* Parts Section */}
              {record.parts.length > 0 && (
                <div className="mb-6">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-4 py-3 rounded-t-xl">
                    <h4 className="text-lg font-bold text-white flex items-center gap-2">
                      <i className="bi bi-box-seam"></i>
                      Kullanılan Parçalar
                    </h4>
                  </div>
                  <div className="bg-white border-x border-b border-gray-200 rounded-b-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Parça</th>
                            <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Adet</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Birim Fiyat</th>
                            <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Toplam</th>
                          </tr>
                        </thead>
                        <tbody>
                          {record.parts.map((part) => (
                            <tr key={part.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                              <td className="py-3 px-4 text-gray-800 font-medium">{part.part.name}</td>
                              <td className="py-3 px-4 text-center text-gray-700">{part.quantity}</td>
                              <td className="py-3 px-4 text-right text-gray-700">{part.unitPriceAtTime.toFixed(2)} TL</td>
                              <td className="py-3 px-4 text-right text-gray-800 font-semibold">{part.lineTotal.toFixed(2)} TL</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="bg-gray-50 border-t-2 border-gray-300">
                            <td colSpan={3} className="py-3 px-4 text-right font-bold text-gray-800">Toplam</td>
                            <td className="py-3 px-4 text-right font-bold text-lg text-gray-900">{totalParts.toFixed(2)} TL</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Payments Section */}
              {record.payments.length > 0 && (
                <div className="mb-6">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-600 px-4 py-3 rounded-t-xl">
                    <h4 className="text-lg font-bold text-white flex items-center gap-2">
                      <i className="bi bi-credit-card"></i>
                      Ödemeler
                    </h4>
                  </div>
                  <div className="bg-white border-x border-b border-gray-200 rounded-b-xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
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
                              <td className="py-3 px-4 text-gray-800 font-medium">
                                {format(new Date(payment.paidAt), 'dd MMM yyyy HH:mm', { locale: tr })}
                              </td>
                              <td className="py-3 px-4 text-right text-gray-800 font-semibold">{payment.amount.toFixed(2)} TL</td>
                              <td className="py-3 px-4 text-center">
                                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                                  {getPaymentMethodLabel(payment.method)}
                                </span>
                              </td>
                              {record.payments.some((p) => p.note) && (
                                <td className="py-3 px-4 text-gray-600">{payment.note || '-'}</td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="bg-gray-50 border-t-2 border-gray-300">
                            <td className="py-3 px-4 font-bold text-gray-800">Toplam Ödenen</td>
                            <td className="py-3 px-4 text-right font-bold text-lg text-gray-900">{totalPayments.toFixed(2)} TL</td>
                            <td colSpan={record.payments.some((p) => p.note) ? 2 : 1} className="py-3 px-4 text-right">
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

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
              <Button onClick={onClose} variant="outline" className="flex items-center gap-2">
                <i className="bi bi-x-lg"></i>
                Kapat
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

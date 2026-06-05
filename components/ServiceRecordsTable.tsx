'use client';

import { ServiceRecord } from '@/lib/services';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import Link from 'next/link';

interface ServiceRecordsTableProps {
  records: ServiceRecord[];
  onRowClick?: (record: ServiceRecord) => void;
  showCustomer?: boolean;
  showMechanic?: boolean;
  isFiltered?: boolean;
  emptyMessage?: string;
}

export default function ServiceRecordsTable({
  records,
  onRowClick,
  showCustomer = false,
  showMechanic = false,
  isFiltered = false,
  emptyMessage,
}: ServiceRecordsTableProps) {
  const getStatusBadge = (status: string) => {
    const badges = {
      COMPLETED: 'badge bg-success',
      IN_PROGRESS: 'badge bg-info',
      PENDING: 'badge bg-warning text-dark',
      CANCELLED: 'badge bg-secondary',
    };
    const labels = {
      COMPLETED: 'Tamamlandı',
      IN_PROGRESS: 'Devam Ediyor',
      PENDING: 'Beklemede',
      CANCELLED: 'İptal',
    };
    return (
      <span className={badges[status as keyof typeof badges] || 'badge bg-secondary'}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const getServiceTypeName = (record: ServiceRecord): string => {
    if (record.serviceType?.name) {
      return record.serviceType.name;
    }
    return '–';
  };

  if (records.length === 0) {
    const message = emptyMessage || (isFiltered 
      ? 'Aranan kriterlere uygun servis kaydı bulunamadı' 
      : 'Henüz servis kaydı yok');
    
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="bi bi-search text-gray-400 text-3xl"></i>
        </div>
        <p className="text-gray-600 font-medium text-lg mb-2">{message}</p>
        {!isFiltered && (
          <Link href="/mechanic/service-records/new" className="btn btn-primary">
            <i className="bi bi-plus-circle me-2"></i>
            Yeni Servis Kaydı
          </Link>
        )}
        {isFiltered && (
          <p className="text-gray-500 text-sm mt-2">Farklı kriterler deneyebilir veya filtreleri temizleyebilirsiniz.</p>
        )}
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th>Tarih</th>
            <th>Plaka</th>
            <th>Marka/Model</th>
            {(showCustomer || showMechanic) && <th>Müşteri</th>}
            {showMechanic && <th>Usta</th>}
            <th>Servis Türü</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr
              key={record.id}
              style={{ cursor: onRowClick ? 'pointer' : 'default' }}
              onClick={() => onRowClick && onRowClick(record)}
            >
              <td>{format(new Date(record.startAt), 'dd MMM yyyy HH:mm', { locale: tr })}</td>
              <td className="fw-semibold">{record.vehicle?.plateNo || '–'}</td>
              <td>
                {record.vehicle?.brand?.name || ''} {record.vehicle?.model || ''}
                {record.vehicle?.year ? ` (${record.vehicle.year})` : ''}
                {!record.vehicle?.brand?.name && !record.vehicle?.model && !record.vehicle?.year && '–'}
              </td>
              {(showCustomer || showMechanic) && (
                <td>
                  {record.vehicle?.customer?.firstName || ''} {record.vehicle?.customer?.lastName || ''}
                </td>
              )}
              {showMechanic && (
                <td>
                  {record.mechanic?.firstName || ''} {record.mechanic?.lastName || ''}
                  {!record.mechanic?.firstName && !record.mechanic?.lastName && '–'}
                </td>
              )}
              <td>
                <span className="badge bg-secondary">
                  {getServiceTypeName(record)}
                </span>
              </td>
              <td>{getStatusBadge(record.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

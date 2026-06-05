interface StatusBadgeProps {
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const badges = {
    COMPLETED: 'badge bg-success',
    IN_PROGRESS: 'badge bg-primary',
    PENDING: 'badge bg-warning text-dark',
    CANCELLED: 'badge bg-danger',
  };
  const labels = {
    COMPLETED: 'Tamamlandı',
    IN_PROGRESS: 'Devam Ediyor',
    PENDING: 'Beklemede',
    CANCELLED: 'İptal',
  };
  return (
    <span className={badges[status] || 'badge bg-secondary'}>
      {labels[status] || status}
    </span>
  );
}


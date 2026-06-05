'use client';

interface DateRangeChipsProps {
  value: 'today' | '7days' | '30days' | 'all';
  onChange: (value: 'today' | '7days' | '30days' | 'all') => void;
}

export default function DateRangeChips({ value, onChange }: DateRangeChipsProps) {
  return (
    <div className="btn-group" role="group">
      <button
        type="button"
        className={`btn btn-sm ${value === 'today' ? 'btn-primary' : 'btn-outline-primary'}`}
        onClick={() => onChange('today')}
      >
        Bugün
      </button>
      <button
        type="button"
        className={`btn btn-sm ${value === '7days' ? 'btn-primary' : 'btn-outline-primary'}`}
        onClick={() => onChange('7days')}
      >
        7 Gün
      </button>
      <button
        type="button"
        className={`btn btn-sm ${value === '30days' ? 'btn-primary' : 'btn-outline-primary'}`}
        onClick={() => onChange('30days')}
      >
        30 Gün
      </button>
      <button
        type="button"
        className={`btn btn-sm ${value === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
        onClick={() => onChange('all')}
      >
        Tümü
      </button>
    </div>
  );
}


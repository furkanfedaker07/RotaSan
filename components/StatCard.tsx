interface StatCardProps {
  title: string;
  value: string | number;
  icon?: string; // Bootstrap icon class name
  color?: 'primary' | 'success' | 'warning' | 'info' | 'danger';
  subtitle?: string;
}

export default function StatCard({ title, value, icon, color = 'primary', subtitle }: StatCardProps) {
  const colorConfig = {
    primary: {
      gradient: 'from-indigo-500 to-purple-600',
      iconBg: 'bg-indigo-100',
      iconColor: 'text-indigo-600',
      textColor: 'text-indigo-600',
    },
    success: {
      gradient: 'from-green-500 to-emerald-600',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      textColor: 'text-green-600',
    },
    warning: {
      gradient: 'from-yellow-500 to-orange-600',
      iconBg: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      textColor: 'text-yellow-600',
    },
    info: {
      gradient: 'from-blue-500 to-indigo-600',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      textColor: 'text-blue-600',
    },
    danger: {
      gradient: 'from-red-500 to-pink-600',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      textColor: 'text-red-600',
    },
  };

  const config = colorConfig[color];

  return (
    <>
      <style jsx global>{`
        .stat-card-title,
        .stat-card-value {
          border-bottom: none !important;
          text-decoration: none !important;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
        }
        .stat-card-title::after,
        .stat-card-title::before,
        .stat-card-value::after,
        .stat-card-value::before {
          display: none !important;
          content: none !important;
        }
      `}</style>
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 h-full">
        <div className={`bg-gradient-to-r ${config.gradient} px-6 py-4`}>
          <div className="flex items-center justify-between">
            <h6 className="stat-card-title text-white/90 text-sm font-semibold uppercase tracking-wide">
              {title}
            </h6>
            {icon && (
              <div className={`w-10 h-10 ${config.iconBg} rounded-lg flex items-center justify-center`}>
                <i className={`bi ${icon} ${config.iconColor} text-lg`}></i>
              </div>
            )}
          </div>
        </div>
        <div className="p-6">
          <h3 className="stat-card-value text-3xl font-bold text-gray-800 mb-1">
            {value || '–'}
          </h3>
          {subtitle && <p className="text-sm text-gray-500 mt-2">{subtitle}</p>}
        </div>
      </div>
    </>
  );
}

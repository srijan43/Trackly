import React from 'react';

const MetricCard = ({ title, value, icon: Icon, color, trend, trendValue }) => {
  return (
    <div className="bg-surface p-6 rounded-lg border border-line transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2.5 rounded-lg ${color} bg-opacity-10 `}>
          <Icon className={color.replace('bg-', 'text-')} size={24} />
        </div>
        {trend && (
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${trend === 'up' ? 'bg-lagoon-soft text-lagoon-ink ' : 'bg-garnet-soft text-garnet-ink '
            }`}>
            {trend === 'up' ? '+' : '-'}{trendValue}%
          </span>
        )}
      </div>
      <div>
        <h3 className="text-ink-2 text-sm font-medium">{title}</h3>
        <p className="text-2xl font-medium text-ink mt-1">{value}</p>
      </div>
    </div>
  );
};

export default MetricCard;

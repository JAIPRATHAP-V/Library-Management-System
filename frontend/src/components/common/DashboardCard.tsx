import React, { useState } from 'react';
import { LucideIcon, ChevronRight } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'teal' | 'blue' | 'indigo' | 'amber' | 'emerald' | 'rose' | 'purple';
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  onClick?: () => void;
  isActive?: boolean;
  actionText?: string;
  tooltipData?: { label: string; value: string | number }[];
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'teal',
  trend,
  onClick,
  isActive = false,
  actionText = 'records',
  tooltipData,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const colorMap = {
    teal: {
      bg: 'bg-teal-50 text-teal-600 border-teal-100',
      activeBorder: 'border-teal-500 ring-4 ring-teal-500/10 shadow-teal-500/10',
      badge: 'bg-teal-50 text-teal-700',
    },
    blue: {
      bg: 'bg-blue-50 text-blue-600 border-blue-100',
      activeBorder: 'border-blue-500 ring-4 ring-blue-500/10 shadow-blue-500/10',
      badge: 'bg-blue-50 text-blue-700',
    },
    indigo: {
      bg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      activeBorder: 'border-indigo-500 ring-4 ring-indigo-500/10 shadow-indigo-500/10',
      badge: 'bg-indigo-50 text-indigo-700',
    },
    amber: {
      bg: 'bg-amber-50 text-amber-600 border-amber-100',
      activeBorder: 'border-amber-500 ring-4 ring-amber-500/10 shadow-amber-500/10',
      badge: 'bg-amber-50 text-amber-700',
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      activeBorder: 'border-emerald-500 ring-4 ring-emerald-500/10 shadow-emerald-500/10',
      badge: 'bg-emerald-50 text-emerald-700',
    },
    rose: {
      bg: 'bg-rose-50 text-rose-600 border-rose-100',
      activeBorder: 'border-rose-500 ring-4 ring-rose-500/10 shadow-rose-500/10',
      badge: 'bg-rose-50 text-rose-700',
    },
    purple: {
      bg: 'bg-purple-50 text-purple-600 border-purple-100',
      activeBorder: 'border-purple-500 ring-4 ring-purple-500/10 shadow-purple-500/10',
      badge: 'bg-purple-50 text-purple-700',
    },
  };

  const scheme = colorMap[color];
  const isClickable = !!onClick;

  return (
    <div
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative bg-white rounded-2xl p-5 border transition-all duration-200 select-none overflow-hidden ${
        isActive
          ? `${scheme.activeBorder} shadow-md scale-[1.02] bg-gradient-to-b from-white to-slate-50/50`
          : 'border-slate-200/80 shadow-sm'
      } ${
        isClickable
          ? 'cursor-pointer hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99]'
          : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</p>
            {isActive && (
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
            )}
          </div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight mt-1">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${scheme.bg} shadow-sm shrink-0`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={`font-semibold px-1.5 py-0.5 rounded ${
                trend.isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}
            >
              {trend.value}
            </span>
          )}
          {subtitle && <span className="text-slate-400 font-medium">{subtitle}</span>}
        </div>
      )}

      {/* Clean inline breakdown tags (never floating or hiding behind anything) */}
      {tooltipData && tooltipData.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 text-[10px]">
          {tooltipData.map((d, i) => (
            <span key={i} className="px-1.5 py-0.5 bg-slate-50 text-slate-600 rounded border border-slate-200/60 font-medium">
              {d.label}: <strong className="text-slate-800">{d.value}</strong>
            </span>
          ))}
        </div>
      )}

      {/* Interactive touch/hover hint */}
      {isClickable && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
          <span className={`font-semibold transition-colors flex items-center gap-1 ${
            isActive ? 'text-teal-600 font-bold' : 'text-slate-400 group-hover:text-slate-600'
          }`}>
            {isActive ? '● Active View' : `Click to show ${actionText}`}
          </span>
          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'rotate-90 text-teal-600' : 'text-slate-400'}`} />
        </div>
      )}
    </div>
  );
};

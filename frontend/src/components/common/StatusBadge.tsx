import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const getColors = (s: string) => {
    switch (s?.toUpperCase()) {
      case 'AVAILABLE':
      case 'ACTIVE':
      case 'APPROVED':
      case 'PAID':
      case 'COMPLETED':
      case 'NEW':
      case 'GOOD':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';

      case 'ISSUED':
      case 'PENDING':
      case 'READY_FOR_PICKUP':
      case 'PARTIALLY_PAID':
      case 'FAIR':
        return 'bg-amber-50 text-amber-700 border-amber-200';

      case 'OVERDUE':
      case 'SUSPENDED':
      case 'LOST':
      case 'DAMAGED':
      case 'REJECTED':
      case 'EXPIRED':
      case 'OUT_OF_STOCK':
      case 'POOR':
        return 'bg-rose-50 text-rose-700 border-rose-200';

      case 'RETURNED':
      case 'WAIVED':
      case 'CANCELLED':
      case 'ARCHIVED':
      case 'INACTIVE':
      case 'UNDER_MAINTENANCE':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatText = (text: string) => {
    if (!text) return '';
    return text.replace(/_/g, ' ');
  };

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border uppercase tracking-wider ${sizeClasses} ${getColors(
        status
      )}`}
    >
      {formatText(status)}
    </span>
  );
};

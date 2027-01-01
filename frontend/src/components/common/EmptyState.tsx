import React from 'react';
import { FolderSearch } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }> | any;
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = FolderSearch,
  title = 'No records found',
  description = 'Try adjusting your search filters or add a new entry.',
  action,
  actionLabel,
  onAction,
}) => {
  const btnLabel = action?.label || actionLabel;
  const btnClick = action?.onClick || onAction;

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-3">
        <Icon className="w-7 h-7" />
      </div>
      <h4 className="text-base font-semibold text-slate-800">{title}</h4>
      <p className="text-sm text-slate-500 max-w-sm mt-1">{description}</p>
      {btnLabel && btnClick && (
        <button
          onClick={btnClick}
          className="mt-4 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-medium transition shadow-sm"
        >
          {btnLabel}
        </button>
      )}
    </div>
  );
};

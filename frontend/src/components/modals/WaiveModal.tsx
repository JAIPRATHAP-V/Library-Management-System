import React, { useState } from 'react';
import { fineApi } from '../../api/services';
import { Fine } from '../../types';
import { useToast } from '../../context/ToastContext';
import { X, ShieldAlert } from 'lucide-react';

interface WaiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  fine: Fine | null;
}

export const WaiveModal: React.FC<WaiveModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  fine,
}) => {
  const { showSuccess, showError } = useToast();
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fine || !reason.trim()) {
      showError('Please provide a legitimate reason for waiving this fine');
      return;
    }

    setIsSubmitting(true);
    try {
      await fineApi.waiveFine(fine.id, { reason: reason.trim() });
      showSuccess(`Fine #${fine.fineNumber} has been waived!`);
      onSuccess();
      onClose();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to waive fine');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !fine) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Waive Fine Authorization</h3>
              <p className="text-xs text-slate-500">Fine #{fine.fineNumber}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1 text-amber-900">
            <div className="flex justify-between">
              <span>Member:</span>
              <span className="font-semibold">{fine.memberName} ({fine.memberCode})</span>
            </div>
            <div className="flex justify-between">
              <span>Outstanding Balance to Waive:</span>
              <span className="font-bold">₹{fine.balanceAmount}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Official Justification / Reason *
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Authorized by Principal/Head of Department due to medical leave..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !reason.trim()}
              className="px-5 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm transition"
            >
              {isSubmitting ? 'Waiving...' : 'Confirm Fine Waiver'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

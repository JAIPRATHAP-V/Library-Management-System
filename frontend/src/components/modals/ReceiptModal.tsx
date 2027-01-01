import React, { useState, useEffect } from 'react';
import { fineApi } from '../../api/services';
import { FinePayment } from '../../types';
import {
  X,
  Printer,
  CheckCircle2,
  Receipt,
  Download,
  Building2,
  Calendar,
  CreditCard,
  User,
  ShieldCheck,
  Hash,
} from 'lucide-react';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  fineId?: number;
  payment?: FinePayment | null;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  fineId,
  payment: initialPayment,
}) => {
  const [payments, setPayments] = useState<FinePayment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<FinePayment | null>(initialPayment || null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialPayment) {
      setSelectedPayment(initialPayment);
    }
  }, [initialPayment]);

  useEffect(() => {
    if (isOpen && fineId && !initialPayment) {
      setIsLoading(true);
      fineApi
        .getFinePayments(fineId)
        .then((res) => {
          const list = res.data.data || [];
          setPayments(list);
          if (list.length > 0) {
            setSelectedPayment(list[0]);
          }
        })
        .catch((e) => console.error(e))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, fineId, initialPayment]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2 text-teal-800 font-bold text-sm">
            <Receipt className="w-4 h-4 text-teal-600" />
            <span>Official Library Settlement Receipt</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {payments.length > 1 && (
            <div className="flex items-center gap-2 p-2 bg-slate-100 rounded-xl text-xs">
              <span className="font-semibold text-slate-500">Receipts for this Fine:</span>
              <div className="flex gap-1.5 overflow-x-auto">
                {payments.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPayment(p)}
                    className={`px-2.5 py-1 rounded-lg font-mono font-bold text-[11px] transition ${
                      selectedPayment?.id === p.id
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    #{idx + 1} ({p.receiptNumber.slice(-5)})
                  </button>
                ))}
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading receipt details...</div>
          ) : selectedPayment ? (
            <div
              id="printable-official-receipt"
              className="bg-gradient-to-b from-white via-slate-50/40 to-slate-50/80 p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5"
            >
              {/* Institution Header */}
              <div className="text-center border-b border-dashed border-slate-200 pb-4">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-black text-sm">
                    DL
                  </div>
                  <h3 className="font-black text-slate-800 tracking-tight text-base uppercase">
                    Digital Library &amp; Resource Management Portal
                  </h3>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Circulation & Automated Overdue Fee Settlement Slip
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  <CheckCircle2 className="w-3 h-3" /> OFFICIAL FISCAL RECEIPT • VERIFIED
                </div>
              </div>

              {/* Receipt Reference Numbers */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/60 font-mono">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-sans">Receipt Number</span>
                  <strong className="text-slate-800 font-bold">{selectedPayment.receiptNumber}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-sans">Date & Time</span>
                  <span className="text-slate-700">
                    {new Date(selectedPayment.paymentDate).toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
              </div>

              {/* Patron & Account Details */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Patron Name:</span>
                  <span className="font-bold text-slate-800">{selectedPayment.memberName}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Fine Reference:</span>
                  <span className="font-mono font-semibold text-slate-700">{selectedPayment.fineNumber}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Payment Channel:</span>
                  <span className="font-bold text-teal-700 px-2 py-0.5 bg-teal-50 rounded border border-teal-100">
                    {selectedPayment.paymentMethod}
                  </span>
                </div>
                {selectedPayment.transactionReference && (
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-400">Transaction Ref / UTR:</span>
                    <span className="font-mono text-slate-700 font-medium">
                      {selectedPayment.transactionReference}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Settled By / Processed Via:</span>
                  <span className="text-slate-700 font-medium">
                    {selectedPayment.receivedByName || 'Student Online Portal Settlement'}
                  </span>
                </div>
                {selectedPayment.notes && (
                  <div className="flex justify-between items-start py-1 border-b border-slate-100">
                    <span className="text-slate-400">Remarks:</span>
                    <span className="text-slate-600 text-right italic max-w-[200px]">
                      {selectedPayment.notes}
                    </span>
                  </div>
                )}
              </div>

              {/* Amount Breakdown Box */}
              <div className="bg-emerald-50/80 p-4 rounded-xl border border-emerald-200 space-y-1.5">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs font-bold text-emerald-900 uppercase">Amount Paid & Settled:</span>
                  <span className="text-2xl font-black text-emerald-700 font-mono">
                    ₹{Number(selectedPayment.amountPaid).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-emerald-800/80 pt-1 border-t border-emerald-200/60">
                  <span>Remaining Fine Balance:</span>
                  <span className="font-bold font-mono">
                    ₹{Number(selectedPayment.remainingFineBalance).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Barcode / Security Stamp Simulation */}
              <div className="pt-2 text-center text-[10px] text-slate-400 space-y-1 border-t border-dashed border-slate-200">
                <div className="font-mono tracking-widest text-slate-600 font-bold">
                  ||||| |||| || |||||| ||||| |||| ||| |||||||
                </div>
                <p>Digital receipt certified by Apex University Digital Library &amp; Resource Management Portal</p>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              No payment receipts recorded for this fine yet.
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="p-4 px-6 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            Print Receipt Slip
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-teal-600/20 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

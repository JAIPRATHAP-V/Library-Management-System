import React, { useState } from 'react';
import { circulationApi, fineApi } from '../../api/services';
import { BookIssue, BookCondition, PaymentMethod } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  X,
  Search,
  RotateCcw,
  Receipt,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  Printer,
  Coins,
  ArrowRight,
} from 'lucide-react';

interface ReturnBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialIssue?: BookIssue;
}

export const ReturnBookModal: React.FC<ReturnBookModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialIssue,
}) => {
  const { showSuccess, showError } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [issues, setIssues] = useState<BookIssue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<BookIssue | null>(initialIssue || null);

  const [condition, setCondition] = useState<BookCondition>('GOOD');
  const [damageFine, setDamageFine] = useState<string>('0');
  const [notes, setNotes] = useState('');

  // Improved Instant Fine Collection
  const [collectFineNow, setCollectFineNow] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [cashTendered, setCashTendered] = useState<string>('');
  const [paymentRef, setPaymentRef] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receiptResult, setReceiptResult] = useState<any>(null);
  const [paymentReceiptResult, setPaymentReceiptResult] = useState<any>(null);

  React.useEffect(() => {
    if (initialIssue) {
      setSelectedIssue(initialIssue);
    }
  }, [initialIssue]);

  const searchActiveIssues = async () => {
    if (!searchQuery.trim()) return;
    try {
      const res = await circulationApi.searchIssues({ query: searchQuery.trim(), status: 'ISSUED', size: 5 });
      setIssues(res.data.data.content);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Error searching active issues');
    }
  };

  const calculateOverdueDays = (dueDateStr?: string) => {
    if (!dueDateStr) return 0;
    const due = new Date(dueDateStr).getTime();
    const now = Date.now();
    if (now <= due) return 0;
    const diffDays = Math.ceil((now - due) / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const overdueDays = selectedIssue ? calculateOverdueDays(selectedIssue.dueDate) : 0;
  const isCapped = overdueDays * 5 > 500;
  const overdueFine = Math.min(overdueDays * 5, 500); // Enforces MAX_FINE_AMOUNT cap (₹500.00)
  const damageFineNum = parseFloat(damageFine) || 0;
  const totalFine = overdueFine + damageFineNum;

  React.useEffect(() => {
    if (totalFine > 0 && cashTendered === '') {
      setCashTendered(String(totalFine));
    }
  }, [totalFine, cashTendered]);

  const cashTenderedNum = parseFloat(cashTendered) || 0;
  const changeDue = paymentMethod === 'CASH' && cashTenderedNum > totalFine ? cashTenderedNum - totalFine : 0;

  const handleReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue) return;

    if (totalFine > 0 && collectFineNow && paymentMethod === 'CASH' && cashTenderedNum < totalFine) {
      showError(`Cash tendered (₹${cashTenderedNum}) is less than total fine (₹${totalFine})`);
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Process Book Return
      const res = await circulationApi.returnBook({
        issueId: selectedIssue.id,
        conditionOnReturn: condition,
        damageFineAmount: damageFineNum,
        notes: notes.trim() || undefined,
      });

      const returnData = res.data.data;
      setReceiptResult(returnData);

      // 2. Collect Fine Immediately if enabled
      if (totalFine > 0 && collectFineNow && returnData.fineId) {
        try {
          const payRes = await fineApi.recordPayment({
            fineId: returnData.fineId,
            amount: totalFine,
            paymentMethod,
            transactionReference: paymentRef.trim() || undefined,
            notes: 'Settled instantly at circulation desk upon return',
          });
          setPaymentReceiptResult(payRes.data.data);
          showSuccess(`Book return & fine payment of ₹${totalFine} completed!`);
        } catch (payErr: any) {
          showError('Book returned, but automatic fine settlement failed. Please collect via Fines page.');
        }
      } else {
        showSuccess('Book return recorded successfully!');
      }

      onSuccess();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to process return');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center">
              <RotateCcw className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">Circulation Return & Fee Settlement</h3>
              <p className="text-xs text-slate-500">Inspect condition, calculate overdue fees, and close loans</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {receiptResult ? (
          /* Receipt View */
          <div className="p-6 space-y-4 text-center overflow-y-auto">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-800">Return Processed Successfully</h4>

            <div id="printable-return-receipt" className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2.5">
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="text-slate-500">Return Receipt #:</span>
                <span className="font-mono font-bold text-slate-800">{receiptResult.returnReceiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Book Title:</span>
                <span className="font-semibold text-slate-800">{receiptResult.bookTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Accession No:</span>
                <span className="font-mono text-teal-700 font-bold">{receiptResult.accessionNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Borrower:</span>
                <span className="font-medium text-slate-800">{receiptResult.memberName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Return Condition:</span>
                <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-semibold text-[11px]">
                  {receiptResult.conditionOnReturn}
                </span>
              </div>
              {receiptResult.overdueDays > 0 && (
                <div className="flex justify-between text-rose-600 font-semibold">
                  <span>Overdue Days:</span>
                  <span>{receiptResult.overdueDays} days late</span>
                </div>
              )}

              {/* Fine Breakdown */}
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                <span className="font-bold text-slate-700">Total Assessed Fine:</span>
                <span className="font-black text-rose-600 text-sm">₹{Number(receiptResult.fineAmount).toFixed(2)}</span>
              </div>

              {/* If Paid Immediately */}
              {paymentReceiptResult && (
                <div className="mt-2 p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Payment Status:</span>
                    <span className="text-emerald-700">PAID & SETTLED (100%)</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>Payment Receipt #:</span>
                    <span className="font-mono font-semibold">{paymentReceiptResult.receiptNumber}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>Payment Channel:</span>
                    <span className="font-medium">{paymentReceiptResult.paymentMethod}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceiptResult(null);
                  setPaymentReceiptResult(null);
                  onClose();
                }}
                className="flex-1 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-teal-600/20 transition"
              >
                Close & Next
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReturn} className="p-6 space-y-4 overflow-y-auto">
            {/* Search active loans if not preselected */}
            {!selectedIssue && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Scan Accession # / Search Loan *
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Accession #, book title, or patron name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), searchActiveIssues())}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={searchActiveIssues}
                    className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-xl hover:bg-slate-900 transition"
                  >
                    Search
                  </button>
                </div>

                {issues.length > 0 && (
                  <div className="mt-2 border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {issues.map((iss) => (
                      <div
                        key={iss.id}
                        onClick={() => setSelectedIssue(iss)}
                        className="p-2.5 hover:bg-teal-50/50 cursor-pointer text-xs flex justify-between items-center transition"
                      >
                        <div>
                          <p className="font-bold text-slate-800">{iss.bookTitle}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            Acc: {iss.accessionNumber} • Patron: {iss.memberName}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold text-teal-600">Select</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Selected Loan Details */}
            {selectedIssue && (
              <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm leading-snug">{selectedIssue.bookTitle}</h4>
                    <p className="text-slate-500 font-mono text-[11px]">
                      Acc: <strong className="text-teal-700">{selectedIssue.accessionNumber}</strong> • Issue #{selectedIssue.issueNumber}
                    </p>
                  </div>
                  {!initialIssue && (
                    <button
                      type="button"
                      onClick={() => setSelectedIssue(null)}
                      className="text-slate-400 hover:text-slate-600 text-xs font-semibold"
                    >
                      Change
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Borrower:</span>
                    <span className="font-semibold text-slate-700">{selectedIssue.memberName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Due Date:</span>
                    <span className="font-semibold text-slate-700">{new Date(selectedIssue.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Overdue Calculation Callout */}
                {overdueDays > 0 ? (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg flex items-center justify-between text-rose-800">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <div>
                        <span className="font-bold block">Overdue by {overdueDays} days</span>
                        <span className="text-[10px] text-rose-600 font-semibold">
                          {isCapped ? 'Capped at Fine Ceiling Limit (₹500.00)' : '₹5.00/day daily penalty'}
                        </span>
                      </div>
                    </div>
                    <span className="font-black text-sm">₹{overdueFine.toFixed(2)}</span>
                  </div>
                ) : (
                  <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Returned on time! Zero overdue penalty.
                  </div>
                )}
              </div>
            )}

            {/* Condition on Return */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Physical Condition on Return
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as BookCondition)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none bg-white font-medium"
              >
                <option value="GOOD">Good (Normal Condition - Return to circulation)</option>
                <option value="FAIR">Fair (Minor wear - Shelve normally)</option>
                <option value="POOR">Poor (Heavy wear)</option>
                <option value="DAMAGED">Damaged (Requires maintenance / repair fee)</option>
              </select>
            </div>

            {/* Extra damage fee */}
            {(condition === 'DAMAGED' || condition === 'POOR') && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Damage Assessment Fee (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={damageFine}
                  onChange={(e) => setDamageFine(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none font-bold"
                />
              </div>
            )}

            {/* Improved Immediate Fine Collection Bar */}
            {totalFine > 0 && (
              <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-slate-800">
                      Total Fine Due: <strong className="text-rose-600">₹{totalFine.toFixed(2)}</strong>
                    </span>
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer select-none text-xs font-bold text-emerald-800">
                    <input
                      type="checkbox"
                      checked={collectFineNow}
                      onChange={(e) => setCollectFineNow(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-slate-300"
                    />
                    Collect Fine Now
                  </label>
                </div>

                {collectFineNow && (
                  <div className="pt-2 border-t border-emerald-200/80 space-y-2 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Method</label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                          className="w-full px-2.5 py-1.5 text-xs border border-emerald-300 rounded-lg bg-white font-medium outline-none"
                        >
                          <option value="CASH">Cash</option>
                          <option value="UPI">UPI / QR</option>
                          <option value="CARD">Card</option>
                        </select>
                      </div>

                      {paymentMethod === 'CASH' ? (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Cash Tendered (₹)</label>
                          <input
                            type="number"
                            min={totalFine}
                            value={cashTendered}
                            onChange={(e) => setCashTendered(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs border border-emerald-300 rounded-lg bg-white font-bold outline-none"
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">Ref ID</label>
                          <input
                            type="text"
                            placeholder="UPI Ref / Approval #"
                            value={paymentRef}
                            onChange={(e) => setPaymentRef(e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs border border-emerald-300 rounded-lg bg-white outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {paymentMethod === 'CASH' && changeDue > 0 && (
                      <div className="flex justify-between items-center text-xs font-bold text-emerald-800 bg-white p-2 rounded-lg border border-emerald-200">
                        <span>Change Due to Patron:</span>
                        <span className="font-black text-emerald-700">₹{changeDue.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            <div>
              <input
                type="text"
                placeholder="Optional return notes or remarks..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-slate-400 text-slate-600"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !selectedIssue}
                className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-md shadow-teal-600/20 transition flex items-center gap-1.5 disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                {isSubmitting
                  ? 'Processing Return...'
                  : totalFine > 0 && collectFineNow
                  ? `Return & Collect ₹${totalFine.toFixed(2)}`
                  : 'Confirm Return'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { fineApi } from '../../api/services';
import { Fine, PaymentMethod } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  X,
  DollarSign,
  Receipt,
  CheckCircle2,
  Printer,
  QrCode,
  CreditCard,
  Banknote,
  Coins,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  fine: Fine | null;
  isStudentOnline?: boolean;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  fine,
  isStudentOnline = false,
}) => {
  const { showSuccess, showError } = useToast();

  const [amount, setAmount] = useState<string>('0');
  const [method, setMethod] = useState<PaymentMethod>(isStudentOnline ? 'UPI' : 'CASH');
  const [cashTendered, setCashTendered] = useState<string>('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<any>(null);

  useEffect(() => {
    if (fine) {
      setAmount(String(fine.balanceAmount));
      setCashTendered(String(fine.balanceAmount));
      setMethod(isStudentOnline ? 'UPI' : 'CASH');
      setReference(isStudentOnline ? `UPI-${Date.now().toString().slice(-6)}` : '');
      setNotes(isStudentOnline ? 'Online fee payment by student' : 'Cash tendered at counter');
      setReceipt(null);
    }
  }, [fine, isStudentOnline]);

  if (!isOpen || !fine) return null;

  const payAmountNum = parseFloat(amount) || 0;
  const cashTenderedNum = parseFloat(cashTendered) || 0;
  const changeDue = method === 'CASH' && cashTenderedNum > payAmountNum ? cashTenderedNum - payAmountNum : 0;
  const remainingBalanceAfterPay = Math.max(0, fine.balanceAmount - payAmountNum);

  const handleQuickAmount = (val: number) => {
    const formatted = val.toFixed(2);
    setAmount(formatted);
    if (method === 'CASH' && (cashTenderedNum < val || cashTendered === '')) {
      setCashTendered(formatted);
    }
  };

  const generateQuickUtr = () => {
    setReference(`UPI-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fine) return;

    if (!payAmountNum || payAmountNum <= 0) {
      showError('Please enter a valid payment amount greater than zero');
      return;
    }
    if (payAmountNum > fine.balanceAmount) {
      showError(`Payment cannot exceed outstanding balance of ₹${fine.balanceAmount}`);
      return;
    }

    if (method === 'CASH' && cashTenderedNum < payAmountNum) {
      showError(`Cash tendered (₹${cashTenderedNum}) is less than amount to pay (₹${payAmountNum})`);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fineApi.recordPayment({
        fineId: fine.id,
        amount: payAmountNum,
        paymentMethod: method,
        transactionReference: reference.trim() || undefined,
        notes: notes.trim() || (isStudentOnline ? 'Student online fee settlement' : 'Received at desk'),
      });
      setReceipt(res.data.data);
      showSuccess(`Payment of ₹${payAmountNum.toFixed(2)} settled successfully!`);
      onSuccess();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to record payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${
                isStudentOnline
                  ? 'bg-gradient-to-tr from-teal-600 to-emerald-500 text-white shadow-teal-600/20'
                  : 'bg-emerald-600 text-white shadow-emerald-600/20'
              }`}
            >
              {isStudentOnline ? <Smartphone className="w-5 h-5" /> : <DollarSign className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-base">
                {isStudentOnline ? 'Student Online Fee Settlement' : 'Receive In-Person Cash at Desk'}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                {fine.fineNumber} • {fine.fineType}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {receipt ? (
          /* Printable Official Receipt View */
          <div className="p-6 space-y-4 overflow-y-auto">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-extrabold text-slate-800">Payment Settled Successfully!</h4>
              <p className="text-xs text-slate-500">
                Official fiscal receipt generated and recorded in the library ledger.
              </p>
            </div>

            {/* Receipt Card */}
            <div
              id="printable-receipt"
              className="p-5 bg-gradient-to-b from-white to-slate-50/80 rounded-2xl border border-slate-200 text-xs space-y-2.5 font-sans shadow-sm"
            >
              <div className="flex justify-between border-b border-dashed border-slate-200 pb-2">
                <span className="text-slate-400 font-medium">Receipt No:</span>
                <span className="font-mono font-bold text-slate-800 text-sm">{receipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Patron Name:</span>
                <span className="font-bold text-slate-800">{receipt.memberName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Fine Reference:</span>
                <span className="font-mono text-slate-700">{receipt.fineNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Channel:</span>
                <span className="font-bold text-teal-700 px-2 py-0.5 bg-teal-50 rounded border border-teal-100">
                  {receipt.paymentMethod}
                </span>
              </div>
              {receipt.transactionReference && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction Ref / UTR:</span>
                  <span className="font-mono text-slate-700">{receipt.transactionReference}</span>
                </div>
              )}
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-800">Amount Paid:</span>
                <span className="font-black text-emerald-600 text-base">
                  ₹{Number(receipt.amountPaid).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-slate-500">
                <span>Remaining Balance Due:</span>
                <span className="font-bold text-slate-800">
                  ₹{Number(receipt.remainingFineBalance).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                <span>Date & Attendant:</span>
                <span>
                  {new Date(receipt.paymentDate).toLocaleString()} (
                  {receipt.receivedByName || (isStudentOnline ? 'Online Self-Service' : 'Desk Staff')})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                Print Slip
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="flex-1 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-teal-600/20 transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
            {/* Fine Overview Summary */}
            <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Borrower:</span>
                <span className="font-bold text-slate-800">
                  {fine.memberName} ({fine.memberCode})
                </span>
              </div>
              {fine.bookTitle && (
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Associated Book:</span>
                  <span className="font-medium text-slate-700 max-w-[240px] truncate">{fine.bookTitle}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Original Total Fine:</span>
                <span className="font-semibold text-slate-700">₹{Number(fine.amount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-1.5 border-t border-slate-200">
                <span className="font-bold text-slate-700">Current Outstanding Balance:</span>
                <span className="font-black text-rose-600 text-base">
                  ₹{Number(fine.balanceAmount).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Quick Amount Buttons */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Payment Amount (₹) *
                </label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickAmount(fine.balanceAmount)}
                    className="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition"
                  >
                    Full Balance
                  </button>
                  {fine.balanceAmount > 10 && (
                    <button
                      type="button"
                      onClick={() => handleQuickAmount(fine.balanceAmount / 2)}
                      className="px-2.5 py-1 text-[11px] font-bold bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition"
                    >
                      50% Part
                    </button>
                  )}
                </div>
              </div>

              <input
                type="number"
                step="0.01"
                min="0.01"
                max={fine.balanceAmount}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 text-lg border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none font-black text-slate-800"
              />

              {payAmountNum < fine.balanceAmount && payAmountNum > 0 && (
                <p className="text-[11px] text-amber-600 mt-1 font-medium">
                  Partial payment. Remaining fine balance after settlement: ₹
                  {remainingBalanceAfterPay.toFixed(2)}
                </p>
              )}
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isStudentOnline ? 'Select Online Payment Method' : 'Counter Payment Method'}
              </label>
              <div className={`grid ${isStudentOnline ? 'grid-cols-3' : 'grid-cols-4'} gap-2`}>
                {(isStudentOnline
                  ? [
                      { id: 'UPI', label: 'UPI / QR', icon: QrCode },
                      { id: 'CARD', label: 'Debit / Card', icon: CreditCard },
                      { id: 'NET_BANKING', label: 'Net Banking', icon: Coins },
                    ]
                  : [
                      { id: 'CASH', label: 'Cash at Desk', icon: Banknote },
                      { id: 'UPI', label: 'UPI / QR', icon: QrCode },
                      { id: 'CARD', label: 'Card / POS', icon: CreditCard },
                      { id: 'NET_BANKING', label: 'Online', icon: Coins },
                    ]
                ).map((m) => {
                  const Icon = m.icon;
                  const isSelected = method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id as PaymentMethod)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition ${
                        isSelected
                          ? 'border-teal-600 bg-teal-50/80 text-teal-800 ring-2 ring-teal-500/20'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-teal-600" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Student UPI Portal QR */}
            {isStudentOnline && method === 'UPI' && (
              <div className="p-4 bg-gradient-to-r from-teal-500/10 via-emerald-500/5 to-teal-500/10 rounded-2xl border border-teal-200/80 flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-white border border-teal-200 flex flex-col items-center justify-center p-1 shadow-sm shrink-0">
                  <QrCode className="w-10 h-10 text-teal-700" />
                  <span className="text-[8px] font-mono text-slate-400">BHIM UPI</span>
                </div>
                <div className="flex-1 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">Scan & Pay via any UPI App</span>
                    <span className="text-[10px] bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded font-mono font-semibold">
                      GPay / PhonePe / Paytm
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    UPI ID: <strong className="font-mono text-slate-700">library.fines@smartlms</strong>
                  </p>
                  <button
                    type="button"
                    onClick={generateQuickUtr}
                    className="inline-flex items-center gap-1 text-[11px] text-teal-600 hover:text-teal-700 font-bold hover:underline"
                  >
                    <Sparkles className="w-3 h-3" /> Auto-fill Sample UPI UTR
                  </button>
                </div>
              </div>
            )}

            {/* Cash Calculator if CASH */}
            {!isStudentOnline && method === 'CASH' && (
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-emerald-900">
                    Cash Tendered by Patron (₹):
                  </label>
                  <input
                    type="number"
                    step="1"
                    min={payAmountNum}
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    className="w-28 px-2.5 py-1 text-sm border border-emerald-300 rounded-lg font-bold text-right bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                {changeDue > 0 && (
                  <div className="flex justify-between items-center text-xs font-bold pt-1 border-t border-emerald-200 text-emerald-800">
                    <span>Change Due to Patron:</span>
                    <span className="text-sm font-black text-emerald-700">₹{changeDue.toFixed(2)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Reference ID input for UPI / Card / Net Banking */}
            {(method === 'UPI' || method === 'CARD' || method === 'NET_BANKING') && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {method === 'UPI' ? 'UPI UTR / Reference No *' : 'Card POS / Auth Reference ID'}
                </label>
                <input
                  type="text"
                  required={isStudentOnline}
                  placeholder={method === 'UPI' ? 'e.g. UPI-20261102-123456' : 'e.g. AUTH-CARD-9988'}
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none font-mono"
                />
              </div>
            )}

            {/* Footer Buttons */}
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
                disabled={isSubmitting}
                className={`px-5 py-2.5 text-xs font-bold text-white rounded-xl shadow-md transition flex items-center gap-1.5 disabled:opacity-50 ${
                  isStudentOnline
                    ? 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 shadow-teal-600/20'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                }`}
              >
                <Receipt className="w-4 h-4" />
                {isSubmitting
                  ? 'Processing Settlement...'
                  : isStudentOnline
                  ? `Confirm & Pay ₹${payAmountNum.toFixed(2)} Online`
                  : `Receive Cash & Record ₹${payAmountNum.toFixed(2)}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

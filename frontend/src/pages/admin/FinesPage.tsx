import React, { useState, useEffect, useCallback } from 'react';
import { fineApi } from '../../api/services';
import { Fine, FineStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { PaymentModal } from '../../components/modals/PaymentModal';
import { WaiveModal } from '../../components/modals/WaiveModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
  DollarSign,
  Search,
  Receipt,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Send,
  CheckCircle2,
  Banknote,
  Smartphone,
  CreditCard,
  Bell,
} from 'lucide-react';

export const FinesPage: React.FC = () => {
  const { isAdmin, isLibrarian } = useAuth();
  const isStaff = isAdmin || isLibrarian;
  const { showSuccess, showError } = useToast();

  const [fines, setFines] = useState<Fine[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [query, setQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modals
  const [fineForPayment, setFineForPayment] = useState<Fine | null>(null);
  const [isStudentOnlinePayment, setIsStudentOnlinePayment] = useState(false);
  const [fineForWaive, setFineForWaive] = useState<Fine | null>(null);
  const [receiptModalFineId, setReceiptModalFineId] = useState<number | null>(null);

  // Payment Request state
  const [sendingRequestId, setSendingRequestId] = useState<number | null>(null);
  const [requestedFineIds, setRequestedFineIds] = useState<Set<number>>(new Set());

  const fetchFines = useCallback(async () => {
    setIsLoading(true);
    try {
      if (isStaff) {
        const res = await fineApi.searchFines({
          query: query.trim() || undefined,
          status: selectedStatus || undefined,
          page,
          size: 10,
        });
        setFines(res.data.data.content);
        setTotalPages(res.data.data.totalPages);
        setTotalElements(res.data.data.totalElements);
      } else {
        const res = await fineApi.getMyFines();
        const data = res.data.data || [];
        setFines(data);
        setTotalPages(1);
        setTotalElements(data.length);
      }
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load fines');
    } finally {
      setIsLoading(false);
    }
  }, [isStaff, query, selectedStatus, page, showError]);

  useEffect(() => {
    fetchFines();
  }, [fetchFines]);

  // Admin / Librarian sends formal payment notice to student
  const handleSendPaymentRequest = async (fine: Fine) => {
    setSendingRequestId(fine.id);
    try {
      await fineApi.requestPayment(fine.id);
      setRequestedFineIds((prev) => new Set(prev).add(fine.id));
      showSuccess(`Payment request notice dispatched to ${fine.memberName} (${fine.memberCode})!`);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Could not send payment request');
    } finally {
      setSendingRequestId(null);
    }
  };

  const handleOpenDeskPayment = (fine: Fine) => {
    setIsStudentOnlinePayment(false);
    setFineForPayment(fine);
  };

  const handleOpenStudentOnlinePayment = (fine: Fine) => {
    setIsStudentOnlinePayment(true);
    setFineForPayment(fine);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            {isStaff ? 'Fines & Settlement Desk' : 'My Outstanding Fines & Settlement Invoices'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isStaff
              ? 'Send official payment request notices to students, collect in-person counter cash, or inspect verified receipts'
              : 'Review pending library overdue charges, pay securely online via UPI / Card, and print official receipts'}
          </p>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by fine #, member name, or student ID..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(0);
            }}
            className="px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white outline-none font-medium text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending Settlement</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PAID">Paid in Full</option>
            <option value="WAIVED">Waived</option>
          </select>
        </div>
      </div>

      {/* Fines Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12">
            <LoadingSpinner message="Retrieving library fee ledger..." />
          </div>
        ) : fines.length === 0 ? (
          <div className="p-12">
            <EmptyState
              icon={DollarSign}
              title="No fines recorded"
              description={
                query || selectedStatus
                  ? 'Try broadening your search or status filter'
                  : 'All library accounts are in good standing with zero overdue dues!'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/75 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-5">Fine Reference</th>
                  <th className="py-3 px-5">Borrower / Student</th>
                  <th className="py-3 px-5">Fine Type</th>
                  <th className="py-3 px-5">Total Fine</th>
                  <th className="py-3 px-5">Paid</th>
                  <th className="py-3 px-5">Outstanding Balance</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fines.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-800 text-sm">
                      {f.fineNumber}
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="font-semibold text-slate-800">{f.memberName}</span>
                      <span className="text-slate-400 block text-[11px] font-mono">{f.memberCode}</span>
                    </td>

                    <td className="py-3.5 px-5 font-semibold text-slate-700">
                      {f.fineType}
                    </td>

                    <td className="py-3.5 px-5 font-medium text-slate-700">
                      ₹{f.amount}
                    </td>

                    <td className="py-3.5 px-5 text-emerald-700 font-medium">
                      ₹{f.paidAmount}
                    </td>

                    <td className="py-3.5 px-5 font-bold text-rose-600 text-sm">
                      ₹{f.balanceAmount}
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="flex flex-col gap-1 items-start">
                        <StatusBadge status={f.status} />
                        {requestedFineIds.has(f.id) && f.status !== 'PAID' && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded font-medium border border-teal-200">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Notice Sent
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                      {/* View Receipt button (Visible to BOTH staff and student if any amount is paid) */}
                      {f.paidAmount > 0 && (
                        <button
                          onClick={() => setReceiptModalFineId(f.id)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                          title="View Official Payment Receipt"
                        >
                          <Receipt className="w-3.5 h-3.5 text-slate-600" /> View Receipt
                        </button>
                      )}

                      {/* Staff Actions: Send Payment Request to Student OR Receive Cash at Desk */}
                      {isStaff && f.status !== 'PAID' && f.status !== 'WAIVED' && (
                        <>
                          <button
                            onClick={() => handleSendPaymentRequest(f)}
                            disabled={sendingRequestId === f.id}
                            className={`px-2.5 py-1 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1 ${
                              requestedFineIds.has(f.id)
                                ? 'bg-slate-600 hover:bg-slate-700'
                                : 'bg-teal-600 hover:bg-teal-700'
                            }`}
                            title="Send Payment Request Notice to Student Member Portal"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {sendingRequestId === f.id
                              ? 'Sending...'
                              : requestedFineIds.has(f.id)
                              ? 'Resend Notice'
                              : 'Send Payment Request'}
                          </button>

                          <button
                            onClick={() => handleOpenDeskPayment(f)}
                            className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                            title="Receive paper cash payment at circulation counter"
                          >
                            <Banknote className="w-3.5 h-3.5 text-emerald-600" /> Receive Cash at Desk
                          </button>

                          <button
                            onClick={() => setFineForWaive(f)}
                            className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1"
                            title="Authorize full fine waiver"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" /> Waive
                          </button>
                        </>
                      )}

                      {/* Student Actions: Pay Fine Online (UPI / Card) */}
                      {!isStaff && f.status !== 'PAID' && f.status !== 'WAIVED' && (
                        <button
                          onClick={() => handleOpenStudentOnlinePayment(f)}
                          className="px-3 py-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition inline-flex items-center gap-1.5 active:scale-95 animate-pulse"
                        >
                          <Smartphone className="w-4 h-4" /> Pay Fine Online (UPI / Card)
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-500">
            <div>
              Showing page <span className="font-semibold text-slate-800">{page + 1}</span> of{' '}
              <span className="font-semibold text-slate-800">{totalPages}</span> ({totalElements} total fines)
            </div>

            <div className="flex items-center gap-1">
              <button
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={!!fineForPayment}
        onClose={() => setFineForPayment(null)}
        onSuccess={fetchFines}
        fine={fineForPayment}
        isStudentOnline={isStudentOnlinePayment}
      />

      {/* Waive Modal */}
      <WaiveModal
        isOpen={!!fineForWaive}
        onClose={() => setFineForWaive(null)}
        onSuccess={fetchFines}
        fine={fineForWaive}
      />

      {/* Official Receipt Modal */}
      <ReceiptModal
        isOpen={!!receiptModalFineId}
        onClose={() => setReceiptModalFineId(null)}
        fineId={receiptModalFineId || undefined}
      />
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { dashboardApi, circulationApi, reservationApi, fineApi } from '../../api/services';
import { LibrarianStats, BookIssue, Reservation, Renewal, Fine } from '../../types';
import { DashboardCard } from '../../components/common/DashboardCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { IssueBookModal } from '../../components/modals/IssueBookModal';
import { ReturnBookModal } from '../../components/modals/ReturnBookModal';
import { PaymentModal } from '../../components/modals/PaymentModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import {
  Repeat,
  RotateCcw,
  CalendarCheck,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  Check,
  X,
  Clock,
  DollarSign,
  PackageCheck,
  Receipt,
  HelpCircle,
  Calculator,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Send,
  Banknote,
  CheckCircle2,
} from 'lucide-react';

type ActiveCardType = 'overdue' | 'loans' | 'renewals' | 'reservations' | 'fines';

export const LibrarianDashboard: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [stats, setStats] = useState<LibrarianStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Active touched card (controls which data table is displayed below)
  const [selectedCard, setSelectedCard] = useState<ActiveCardType>('overdue');

  // Extended Data for Active Loans & Fines
  const [activeLoans, setActiveLoans] = useState<BookIssue[]>([]);
  const [pendingFinesList, setPendingFinesList] = useState<Fine[]>([]);
  const [isTableLoading, setIsTableLoading] = useState(false);

  // Modals
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [selectedIssueToReturn, setSelectedIssueToReturn] = useState<BookIssue | null>(null);
  const [fineForPayment, setFineForPayment] = useState<Fine | null>(null);
  const [receiptModalFineId, setReceiptModalFineId] = useState<number | null>(null);
  const [sendingRequestId, setSendingRequestId] = useState<number | null>(null);
  const [requestedFineIds, setRequestedFineIds] = useState<Set<number>>(new Set());

  // Policy formula explanation drawer
  const [showPolicyGuide, setShowPolicyGuide] = useState(false);

  const handleSendPaymentRequest = async (fine: Fine) => {
    setSendingRequestId(fine.id);
    try {
      await fineApi.requestPayment(fine.id);
      setRequestedFineIds((prev) => new Set(prev).add(fine.id));
      showSuccess(`Payment request notice sent to student ${fine.memberName}!`);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Could not send payment request');
    } finally {
      setSendingRequestId(null);
    }
  };

  const fetchStats = useCallback(async () => {
    try {
      const res = await dashboardApi.getLibrarianStats();
      setStats(res.data.data);
    } catch (e) {
      console.error(e);
      showError('Could not load librarian console statistics');
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  // Fetch data depending on which card the user touched
  const fetchCardData = useCallback(async (card: ActiveCardType) => {
    setIsTableLoading(true);
    try {
      if (card === 'loans') {
        const res = await circulationApi.searchIssues({ status: 'ISSUED', size: 10 });
        setActiveLoans(res.data.data.content);
      } else if (card === 'fines') {
        const res = await fineApi.searchFines({ status: 'PENDING', size: 10 });
        setPendingFinesList(res.data.data.content);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsTableLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchCardData(selectedCard);
  }, [selectedCard, fetchCardData]);

  // Card Touch Handler
  const handleCardTouch = (card: ActiveCardType) => {
    setSelectedCard(card);
    const element = document.getElementById('card-data-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleProcessRenewal = async (id: number, approve: boolean) => {
    try {
      await circulationApi.processRenewal(id, approve, approve ? 'Approved at circulation desk' : 'Librarian rejected');
      showSuccess(`Renewal request ${approve ? 'approved' : 'rejected'}!`);
      fetchStats();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to process renewal');
    }
  };

  const handleUpdateReservation = async (id: number, status: string) => {
    try {
      await reservationApi.updateStatus(id, status);
      showSuccess(`Reservation updated to ${status}!`);
      fetchStats();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to update reservation');
    }
  };

  const handleQuickReturn = (iss: BookIssue) => {
    setSelectedIssueToReturn(iss);
    setIsReturnModalOpen(true);
  };

  if (isLoading) {
    return <LoadingSpinner message="Opening librarian circulation console..." />;
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Circulation Operations Console</h1>
            <span className="px-2.5 py-0.5 bg-teal-50 border border-teal-200 text-teal-700 text-[11px] font-bold rounded-full">
              Live Desk Mode
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Touch any card to inspect live records, settle overdue fines, and approve loan renewals
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => setShowPolicyGuide(!showPolicyGuide)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
          >
            <HelpCircle className="w-4 h-4 text-slate-500" /> Fine Flow Guide
          </button>
          <button
            onClick={() => setIsIssueModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm transition active:scale-95"
          >
            <ArrowUpRight className="w-4 h-4" /> Issue Book
          </button>
          <button
            onClick={() => {
              setSelectedIssueToReturn(null);
              setIsReturnModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold shadow-sm transition active:scale-95"
          >
            <ArrowDownLeft className="w-4 h-4" /> Return & Settle
          </button>
        </div>
      </div>

      {/* Interactive Fine Flow & Policy Guide Drawer */}
      {showPolicyGuide && (
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 text-white p-6 rounded-2xl border border-slate-700 shadow-xl animate-in slide-in-from-top-4 duration-200">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">Library Circulation & Automated Fine Calculation Flow</h3>
                <p className="text-xs text-slate-400">Policy rules governed dynamically by System Settings</p>
              </div>
            </div>
            <button onClick={() => setShowPolicyGuide(false)} className="text-slate-400 hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {/* Step 1 */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1.5">
              <span className="font-bold text-teal-400 font-mono text-[11px] block">STEP 1 • CHECKOUT</span>
              <h4 className="font-bold text-white text-sm">Issue & Quota Check</h4>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Borrower account is validated (Active status, borrowing limit: Students ≤ 3, Faculty ≤ 7). Physical copy status switches to <code className="bg-white/10 px-1 rounded text-teal-300">ISSUED</code> and due date is set (+14 days).
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1.5">
              <span className="font-bold text-amber-400 font-mono text-[11px] block">STEP 2 • OVERDUE ACCRUAL</span>
              <h4 className="font-bold text-white text-sm">Fine Formula</h4>
              <div className="bg-slate-950/70 p-2.5 rounded-lg border border-white/5 font-mono text-[11px] text-amber-300">
                Overdue Days = Max(0, Today - DueDate)<br />
                Base Fine = Overdue Days × ₹5.00/day<br />
                Total Fine = Min(Base Fine, ₹500 Cap) + Damage
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1.5">
              <span className="font-bold text-emerald-400 font-mono text-[11px] block">STEP 3 • SETTLEMENT</span>
              <h4 className="font-bold text-white text-sm">Immediate Fee Collection</h4>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                When returned, the desk can collect cash/UPI/card immediately, generating Return Receipt (<code className="bg-white/10 px-1 rounded text-emerald-300">RET-</code>) and Payment Receipt (<code className="bg-white/10 px-1 rounded text-emerald-300">PAY-</code>) in a single step.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Metric Cards (Touching / Clicking any card switches the data table below) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <DashboardCard
          title="Active Loans"
          value={stats?.todayIssues || 0}
          subtitle="Currently checked out"
          icon={Repeat}
          color="indigo"
          onClick={() => handleCardTouch('loans')}
          isActive={selectedCard === 'loans'}
          actionText="all active loans"
          tooltipData={[
            { label: 'Total Issued in System', value: stats?.todayIssues || 0 },
            { label: 'Returned to Date', value: stats?.todayReturns || 0 },
          ]}
        />

        <DashboardCard
          title="Overdue Books"
          value={stats?.activeOverdueCount || 0}
          subtitle="Accruing daily fines"
          icon={AlertTriangle}
          color="rose"
          onClick={() => handleCardTouch('overdue')}
          isActive={selectedCard === 'overdue'}
          actionText="overdue tracker"
          tooltipData={[
            { label: 'Delinquent Loans', value: stats?.activeOverdueCount || 0 },
            { label: 'Fine Rate', value: '₹5.00 / day' },
          ]}
        />

        <DashboardCard
          title="Loan Renewals"
          value={stats?.pendingRenewalsCount || 0}
          subtitle="Awaiting desk approval"
          icon={RotateCcw}
          color="amber"
          onClick={() => handleCardTouch('renewals')}
          isActive={selectedCard === 'renewals'}
          actionText="renewal requests"
          tooltipData={[
            { label: 'Pending Requests', value: stats?.pendingRenewalsCount || 0 },
            { label: 'Max Renewals Permitted', value: '2 times' },
          ]}
        />

        <DashboardCard
          title="Hold Requests"
          value={stats?.pendingReservationsCount || 0}
          subtitle="Patrons in queue"
          icon={CalendarCheck}
          color="purple"
          onClick={() => handleCardTouch('reservations')}
          isActive={selectedCard === 'reservations'}
          actionText="reservation queue"
          tooltipData={[
            { label: 'Pending Holds', value: stats?.pendingReservationsCount || 0 },
            { label: 'Hold Pickup Window', value: '3 days' },
          ]}
        />

        <DashboardCard
          title="Pending Fines"
          value={`₹${stats?.pendingFinesAmount || 0}`}
          subtitle="Outstanding dues"
          icon={DollarSign}
          color="emerald"
          onClick={() => handleCardTouch('fines')}
          isActive={selectedCard === 'fines'}
          actionText="unpaid fines ledger"
          tooltipData={[
            { label: 'Outstanding Balance', value: `₹${stats?.pendingFinesAmount || 0}` },
            { label: 'Payment Channels', value: 'Cash, UPI, Card' },
          ]}
        />
      </div>

      {/* Dynamic Data Table Section (Changes based on which card the user touches) */}
      <div id="card-data-section" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Table Section Header with Tab Pills */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/60">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-2">
                {selectedCard === 'overdue' && <AlertTriangle className="w-4 h-4 text-rose-500" />}
                {selectedCard === 'loans' && <Repeat className="w-4 h-4 text-indigo-500" />}
                {selectedCard === 'renewals' && <RotateCcw className="w-4 h-4 text-amber-500" />}
                {selectedCard === 'reservations' && <CalendarCheck className="w-4 h-4 text-purple-500" />}
                {selectedCard === 'fines' && <DollarSign className="w-4 h-4 text-emerald-500" />}

                {selectedCard === 'overdue' && 'Overdue Loans & Fine Accrual Tracker'}
                {selectedCard === 'loans' && 'Active Library Circulation Loans'}
                {selectedCard === 'renewals' && 'Pending Loan Renewal Extension Requests'}
                {selectedCard === 'reservations' && 'Book Hold & Reservation Queue'}
                {selectedCard === 'fines' && 'Unpaid Fines & Rapid Settlement Ledger'}
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 bg-white border border-slate-200 text-slate-700 rounded-md">
                Card Data View
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing real-time records for the selected card above
            </p>
          </div>

          {/* Quick tab switcher */}
          <div className="flex items-center gap-1.5 bg-slate-200/60 p-1 rounded-xl text-xs font-semibold">
            {[
              { id: 'overdue', label: 'Overdue' },
              { id: 'loans', label: 'Loans' },
              { id: 'renewals', label: 'Renewals' },
              { id: 'reservations', label: 'Holds' },
              { id: 'fines', label: 'Fines' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleCardTouch(tab.id as ActiveCardType)}
                className={`px-3 py-1.5 rounded-lg transition text-[11px] ${
                  selectedCard === tab.id
                    ? 'bg-white text-slate-800 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table Content */}
        {isTableLoading ? (
          <div className="py-16">
            <LoadingSpinner message="Retrieving card details..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* 1. OVERDUE BOOKS VIEW */}
            {selectedCard === 'overdue' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-5">Issue #</th>
                    <th className="py-3 px-5">Book Info</th>
                    <th className="py-3 px-5">Borrower</th>
                    <th className="py-3 px-5">Scheduled Due</th>
                    <th className="py-3 px-5">Overdue Days</th>
                    <th className="py-3 px-5">Accrued Fine</th>
                    <th className="py-3 px-5 text-right">Rapid Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.urgentOverdueIssues?.map((iss) => (
                    <tr key={iss.id} className="hover:bg-rose-50/30 transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-700">{iss.issueNumber}</td>
                      <td className="py-3.5 px-5 font-semibold text-slate-800">
                        {iss.bookTitle}
                        <span className="block text-[11px] font-mono text-teal-700 font-semibold">Acc: {iss.accessionNumber}</span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="font-semibold text-slate-800 block">{iss.memberName}</span>
                        <span className="text-slate-400 font-mono text-[11px]">{iss.memberCode}</span>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 font-medium">
                        {new Date(iss.dueDate).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="px-2.5 py-0.5 bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[11px] rounded-full inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {iss.overdueDays} days late
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-black text-rose-600 text-sm">
                        ₹{Number(iss.calculatedFine || 0).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleQuickReturn(iss)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition inline-flex items-center gap-1"
                        >
                          <Receipt className="w-3.5 h-3.5" /> Return & Collect Fine
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.urgentOverdueIssues || stats.urgentOverdueIssues.length === 0) && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        🎉 Great news! Zero books are currently overdue.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {/* 2. ACTIVE LOANS VIEW */}
            {selectedCard === 'loans' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-5">Issue #</th>
                    <th className="py-3 px-5">Book Title</th>
                    <th className="py-3 px-5">Borrower</th>
                    <th className="py-3 px-5">Issue Date</th>
                    <th className="py-3 px-5">Due Date</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeLoans.map((iss) => (
                    <tr key={iss.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-700">{iss.issueNumber}</td>
                      <td className="py-3.5 px-5">
                        <span className="font-semibold text-slate-800 block">{iss.bookTitle}</span>
                        <span className="text-teal-700 font-mono text-[11px]">Acc: {iss.accessionNumber}</span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="font-semibold text-slate-800">{iss.memberName}</span>
                        <span className="text-slate-400 block text-[11px] font-mono">{iss.memberCode}</span>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{new Date(iss.issueDate).toLocaleDateString()}</td>
                      <td className="py-3.5 px-5 font-semibold text-slate-800">{new Date(iss.dueDate).toLocaleDateString()}</td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={iss.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleQuickReturn(iss)}
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                        >
                          Check In / Return
                        </button>
                      </td>
                    </tr>
                  ))}
                  {activeLoans.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        No active loans currently recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {/* 3. PENDING RENEWALS VIEW */}
            {selectedCard === 'renewals' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-5">Renewal #</th>
                    <th className="py-3 px-5">Book Title</th>
                    <th className="py-3 px-5">Member</th>
                    <th className="py-3 px-5">Current Due</th>
                    <th className="py-3 px-5">Requested Due</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.pendingRenewals?.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-700">{r.renewalNumber}</td>
                      <td className="py-3.5 px-5 font-semibold text-slate-800">{r.bookTitle}</td>
                      <td className="py-3.5 px-5 text-slate-600">{r.memberName}</td>
                      <td className="py-3.5 px-5 text-slate-500">{new Date(r.oldDueDate).toLocaleDateString()}</td>
                      <td className="py-3.5 px-5 font-bold text-teal-700">{new Date(r.newDueDate).toLocaleDateString()}</td>
                      <td className="py-3.5 px-5 text-right space-x-2">
                        <button
                          onClick={() => handleProcessRenewal(r.id, true)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleProcessRenewal(r.id, false)}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.pendingRenewals || stats.pendingRenewals.length === 0) && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        No pending loan renewal extension requests.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {/* 4. HOLD RESERVATIONS VIEW */}
            {selectedCard === 'reservations' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-5">Hold #</th>
                    <th className="py-3 px-5">Book Title</th>
                    <th className="py-3 px-5">Patron</th>
                    <th className="py-3 px-5">Reserved Date</th>
                    <th className="py-3 px-5">Queue Position</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.pendingReservations?.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-700">{res.reservationNumber}</td>
                      <td className="py-3.5 px-5 font-semibold text-slate-800">{res.bookTitle}</td>
                      <td className="py-3.5 px-5">
                        <span className="font-semibold text-slate-800">{res.memberName}</span>
                        <span className="text-slate-400 block text-[11px] font-mono">{res.memberCode}</span>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{new Date(res.reservationDate).toLocaleDateString()}</td>
                      <td className="py-3.5 px-5 font-black text-teal-700">#{res.queuePosition}</td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={res.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-1.5">
                        <button
                          onClick={() => handleUpdateReservation(res.id, 'APPROVED')}
                          className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleUpdateReservation(res.id, 'READY_FOR_PICKUP')}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                        >
                          <PackageCheck className="w-3.5 h-3.5" /> Ready for Pickup
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.pendingReservations || stats.pendingReservations.length === 0) && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        No pending book hold requests in queue.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {/* 5. OUTSTANDING FINES VIEW */}
            {selectedCard === 'fines' && (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-5">Fine #</th>
                    <th className="py-3 px-5">Member</th>
                    <th className="py-3 px-5">Reason</th>
                    <th className="py-3 px-5">Total Fine</th>
                    <th className="py-3 px-5">Balance Due</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Collect Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingFinesList.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-700">{f.fineNumber}</td>
                      <td className="py-3.5 px-5">
                        <span className="font-semibold text-slate-800 block">{f.memberName}</span>
                        <span className="text-slate-400 font-mono text-[11px]">{f.memberCode}</span>
                      </td>
                      <td className="py-3.5 px-5 font-medium text-slate-600">{f.fineType}</td>
                      <td className="py-3.5 px-5 font-semibold text-slate-700">₹{Number(f.amount).toFixed(2)}</td>
                      <td className="py-3.5 px-5 font-black text-rose-600 text-sm">₹{Number(f.balanceAmount).toFixed(2)}</td>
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
                        {f.paidAmount > 0 && (
                          <button
                            onClick={() => setReceiptModalFineId(f.id)}
                            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                          >
                            <Receipt className="w-3.5 h-3.5 text-slate-600" /> Receipt
                          </button>
                        )}
                        {f.status !== 'PAID' && (
                          <>
                            <button
                              onClick={() => handleSendPaymentRequest(f)}
                              disabled={sendingRequestId === f.id}
                              className={`px-2.5 py-1 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1 ${
                                requestedFineIds.has(f.id)
                                  ? 'bg-slate-600 hover:bg-slate-700'
                                  : 'bg-teal-600 hover:bg-teal-700'
                              }`}
                              title="Send payment request notice to student"
                            >
                              <Send className="w-3.5 h-3.5" />
                              {sendingRequestId === f.id
                                ? 'Sending...'
                                : requestedFineIds.has(f.id)
                                ? 'Resend'
                                : 'Send Request'}
                            </button>

                            <button
                              onClick={() => setFineForPayment(f)}
                              className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                              title="Receive paper cash tendered at circulation desk"
                            >
                              <Banknote className="w-3.5 h-3.5 text-emerald-600" /> Receive Cash
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                  {pendingFinesList.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        No outstanding fines awaiting payment.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <IssueBookModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        onSuccess={fetchStats}
      />

      <ReturnBookModal
        isOpen={isReturnModalOpen}
        onClose={() => {
          setIsReturnModalOpen(false);
          setSelectedIssueToReturn(null);
        }}
        onSuccess={fetchStats}
        initialIssue={selectedIssueToReturn || undefined}
      />

      <PaymentModal
        isOpen={!!fineForPayment}
        onClose={() => setFineForPayment(null)}
        onSuccess={() => {
          fetchStats();
          fetchCardData('fines');
        }}
        fine={fineForPayment}
        isStudentOnline={false}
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

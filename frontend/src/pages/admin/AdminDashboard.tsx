import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, fineApi } from '../../api/services';
import { AdminDashboardStats, Fine } from '../../types';
import { DashboardCard } from '../../components/common/DashboardCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { IssueBookModal } from '../../components/modals/IssueBookModal';
import { ReturnBookModal } from '../../components/modals/ReturnBookModal';
import { BookFormModal } from '../../components/modals/BookFormModal';
import { MemberFormModal } from '../../components/modals/MemberFormModal';
import { PaymentModal } from '../../components/modals/PaymentModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import {
  BookOpen,
  Boxes,
  Users,
  Repeat,
  AlertTriangle,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  UserPlus,
  Receipt,
  Send,
  Banknote,
  CheckCircle2,
  Clock,
  Eye,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';

type ActiveTabType = 'issues' | 'returns' | 'reservations' | 'payments' | 'fines';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Active tab in the data console below the cards
  const [activeTab, setActiveTab] = useState<ActiveTabType>('payments');

  // Pending fines for the 'fines' tab
  const [pendingFines, setPendingFines] = useState<Fine[]>([]);
  const [sendingRequestId, setSendingRequestId] = useState<number | null>(null);
  const [requestedFineIds, setRequestedFineIds] = useState<Set<number>>(new Set());

  // Modals state
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [fineForPayment, setFineForPayment] = useState<Fine | null>(null);
  const [receiptModalFineId, setReceiptModalFineId] = useState<number | null>(null);

  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await dashboardApi.getAdminStats();
      setStats(res.data.data);
    } catch (e: any) {
      console.error('Failed to load dashboard data', e);
      setLoadError(e.response?.data?.message || 'Authentication session expired or data unavailable');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPendingFines = useCallback(async () => {
    try {
      const res = await fineApi.searchFines({ status: 'PENDING', size: 10 });
      setPendingFines(res.data.data.content);
    } catch (e) {
      console.error('Failed to load pending fines', e);
    }
  }, []);

  useEffect(() => {
    fetchDashboardStats();
    fetchPendingFines();
  }, [fetchDashboardStats, fetchPendingFines]);

  const handleCardClick = (tab: ActiveTabType) => {
    setActiveTab(tab);
    const element = document.getElementById('admin-data-console');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSendPaymentRequest = async (fine: Fine) => {
    setSendingRequestId(fine.id);
    try {
      await fineApi.requestPayment(fine.id);
      setRequestedFineIds((prev) => new Set(prev).add(fine.id));
      showSuccess(`Payment request dispatched to ${fine.memberName} (${fine.memberCode})!`);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Could not send payment notice');
    } finally {
      setSendingRequestId(null);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading live library analytics..." />;
  }

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      {loadError && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <div>
              <span className="font-bold block">Live Analytics Sync Paused</span>
              {loadError}. Your browser token from the previous session expired.
            </div>
          </div>
          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = '/login?session=expired';
            }}
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition shadow-sm self-start sm:self-auto"
          >
            Re-Authenticate with 1-Click
          </button>
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Admin Operations Intelligence</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time library operations, automated fee settlement requests, and inventory monitoring
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsIssueModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm transition active:scale-95"
          >
            <ArrowUpRight className="w-4 h-4" /> Issue Book
          </button>
          <button
            onClick={() => setIsReturnModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold shadow-sm transition active:scale-95"
          >
            <ArrowDownLeft className="w-4 h-4" /> Return Book
          </button>
          <button
            onClick={() => setIsAddBookModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4 text-teal-600" /> New Title
          </button>
          <button
            onClick={() => setIsAddMemberModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-semibold transition"
          >
            <UserPlus className="w-4 h-4 text-teal-600" /> Add Member
          </button>
        </div>
      </div>

      {/* Dynamic Statistics Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Titles / Copies"
          value={`${stats?.totalBooks || 0} / ${stats?.totalBookCopies || 0}`}
          subtitle={`${stats?.availableBookCopies || 0} available for issue`}
          icon={BookOpen}
          color="teal"
          onClick={() => navigate('/admin/books')}
          actionText="books catalog"
          tooltipData={[
            { label: 'Master Titles', value: stats?.totalBooks || 0 },
            { label: 'Physical Copies', value: stats?.totalBookCopies || 0 },
            { label: 'Available', value: stats?.availableBookCopies || 0 },
          ]}
        />
        <DashboardCard
          title="Currently Issued"
          value={stats?.issuedBooks || 0}
          subtitle="Books on active loans"
          icon={Repeat}
          color="indigo"
          onClick={() => handleCardClick('issues')}
          isActive={activeTab === 'issues'}
          actionText="issues below"
          tooltipData={[
            { label: 'Active Loans', value: stats?.issuedBooks || 0 },
          ]}
        />
        <DashboardCard
          title="Total Members"
          value={stats?.totalMembers || 0}
          subtitle={`${stats?.activeMembers || 0} active borrowing accounts`}
          icon={Users}
          color="blue"
          onClick={() => navigate('/admin/members')}
          actionText="members"
          tooltipData={[
            { label: 'Total Registered', value: stats?.totalMembers || 0 },
            { label: 'Active Borrowers', value: stats?.activeMembers || 0 },
          ]}
        />
        <DashboardCard
          title="Overdue Books"
          value={stats?.overdueBooks || 0}
          subtitle="Past scheduled due date"
          icon={AlertTriangle}
          color="rose"
          onClick={() => handleCardClick('returns')}
          isActive={activeTab === 'returns'}
          actionText="returns below"
          tooltipData={[
            { label: 'Overdue Books', value: stats?.overdueBooks || 0 },
            { label: 'Daily Rate', value: '₹5.00' },
          ]}
        />
        <DashboardCard
          title="Pending Reservations"
          value={stats?.pendingReservations || 0}
          subtitle="Patrons in reservation queue"
          icon={CalendarCheck}
          color="purple"
          onClick={() => handleCardClick('reservations')}
          isActive={activeTab === 'reservations'}
          actionText="reservations below"
          tooltipData={[
            { label: 'Pending Holds', value: stats?.pendingReservations || 0 },
          ]}
        />
        <DashboardCard
          title="Outstanding Fines"
          value={`₹${stats?.totalOutstandingFines || 0}`}
          subtitle="Uncollected late fees"
          icon={DollarSign}
          color="amber"
          onClick={() => handleCardClick('fines')}
          isActive={activeTab === 'fines'}
          actionText="uncollected dues below"
          tooltipData={[
            { label: 'Uncollected Dues', value: `₹${stats?.totalOutstandingFines || 0}` },
          ]}
        />
        <DashboardCard
          title="Fines Collected"
          value={`₹${stats?.totalCollectedFines || 0}`}
          subtitle="Total recorded receipts"
          icon={TrendingUp}
          color="emerald"
          onClick={() => handleCardClick('payments')}
          isActive={activeTab === 'payments'}
          actionText="payments below"
          tooltipData={[
            { label: 'Settled Receipts', value: `₹${stats?.totalCollectedFines || 0}` },
          ]}
        />
        <DashboardCard
          title="Shelf Inventory"
          value={stats?.availableBookCopies || 0}
          subtitle="Copies ready on stacks"
          icon={Boxes}
          color="teal"
          onClick={() => navigate('/admin/inventory')}
          actionText="inventory stacks"
          tooltipData={[
            { label: 'Available Stacks Copies', value: stats?.availableBookCopies || 0 },
          ]}
        />
      </div>

      {/* Interactive Data Console (Renders Directly Below the Cards When Touching Any Card) */}
      <div id="admin-data-console" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden scroll-mt-6">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/70">
          <div>
            <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
              {activeTab === 'issues' && <Repeat className="w-5 h-5 text-indigo-600" />}
              {activeTab === 'returns' && <ArrowDownLeft className="w-5 h-5 text-rose-600" />}
              {activeTab === 'reservations' && <CalendarCheck className="w-5 h-5 text-purple-600" />}
              {activeTab === 'payments' && <TrendingUp className="w-5 h-5 text-emerald-600" />}
              {activeTab === 'fines' && <DollarSign className="w-5 h-5 text-amber-600" />}

              {activeTab === 'issues' && 'Active Circulation Loans'}
              {activeTab === 'returns' && 'Recent Returns & Check-in Tracker'}
              {activeTab === 'reservations' && 'Active Patron Reservations Queue'}
              {activeTab === 'payments' && 'Fines Collected & Official Receipts'}
              {activeTab === 'fines' && 'Outstanding Unsettled Fines Ledger'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live database records synced in real time across the library system
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('issues')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'issues' ? 'bg-white text-slate-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active Loans
            </button>
            <button
              onClick={() => setActiveTab('returns')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'returns' ? 'bg-white text-slate-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Returns
            </button>
            <button
              onClick={() => setActiveTab('reservations')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'reservations' ? 'bg-white text-slate-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Reservations
            </button>
            <button
              onClick={() => setActiveTab('fines')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'fines' ? 'bg-white text-slate-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unsettled Fines
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeTab === 'payments' ? 'bg-white text-slate-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Receipts ({stats?.recentPayments?.length || 0})
            </button>
          </div>
        </div>

        <div className="p-5">
          {/* TAB 1: ACTIVE ISSUES */}
          {activeTab === 'issues' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3">Issue #</th>
                    <th className="pb-3">Book Title</th>
                    <th className="pb-3">Accession</th>
                    <th className="pb-3">Member</th>
                    <th className="pb-3">Issue Date</th>
                    <th className="pb-3">Due Date</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.recentIssues?.map((i) => (
                    <tr key={i.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-700">{i.issueNumber}</td>
                      <td className="py-3 font-semibold text-slate-800">{i.bookTitle}</td>
                      <td className="py-3 font-mono text-teal-700">{i.accessionNumber}</td>
                      <td className="py-3 text-slate-700">{i.memberName}</td>
                      <td className="py-3 text-slate-500">{new Date(i.issueDate).toLocaleDateString()}</td>
                      <td className="py-3 text-slate-800 font-semibold">{new Date(i.dueDate).toLocaleDateString()}</td>
                      <td className="py-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {i.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recentIssues || stats.recentIssues.length === 0) && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No active issues recorded currently.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: RETURNS */}
          {activeTab === 'returns' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3">Return Receipt</th>
                    <th className="pb-3">Book Title</th>
                    <th className="pb-3">Member</th>
                    <th className="pb-3">Overdue Days</th>
                    <th className="pb-3">Fine Incurred</th>
                    <th className="pb-3">Return Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.recentReturns?.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-700">{r.returnReceiptNumber}</td>
                      <td className="py-3 font-semibold text-slate-800">{r.bookTitle}</td>
                      <td className="py-3 text-slate-700">{r.memberName}</td>
                      <td className="py-3 font-mono">{r.overdueDays} days</td>
                      <td className="py-3 font-bold text-rose-600">₹{r.fineAmount}</td>
                      <td className="py-3 text-slate-500">{new Date(r.returnDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  {(!stats?.recentReturns || stats.recentReturns.length === 0) && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No recent book returns recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: RESERVATIONS */}
          {activeTab === 'reservations' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3">Reservation #</th>
                    <th className="pb-3">Book Title</th>
                    <th className="pb-3">Member</th>
                    <th className="pb-3">Queue Position</th>
                    <th className="pb-3">Reserved On</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.recentReservations?.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-700">{res.reservationNumber}</td>
                      <td className="py-3 font-semibold text-slate-800">{res.bookTitle}</td>
                      <td className="py-3 text-slate-700">{res.memberName}</td>
                      <td className="py-3 font-bold text-teal-700">#{res.queuePosition}</td>
                      <td className="py-3 text-slate-500">{new Date(res.reservationDate).toLocaleDateString()}</td>
                      <td className="py-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          {res.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recentReservations || stats.recentReservations.length === 0) && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No pending reservations.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: UNSETTLED FINES */}
          {activeTab === 'fines' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3">Fine Ref</th>
                    <th className="pb-3">Borrower / Student</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Original Fine</th>
                    <th className="pb-3">Balance Due</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Settlement Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingFines.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-700">{f.fineNumber}</td>
                      <td className="py-3">
                        <span className="font-semibold text-slate-800 block">{f.memberName}</span>
                        <span className="text-slate-400 font-mono text-[10px]">{f.memberCode}</span>
                      </td>
                      <td className="py-3 text-slate-600">{f.fineType}</td>
                      <td className="py-3 text-slate-700">₹{Number(f.amount).toFixed(2)}</td>
                      <td className="py-3 font-black text-rose-600 text-sm">₹{Number(f.balanceAmount).toFixed(2)}</td>
                      <td className="py-3">
                        <div className="flex flex-col gap-1 items-start">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            {f.status}
                          </span>
                          {requestedFineIds.has(f.id) && (
                            <span className="inline-flex items-center gap-1 text-[9px] text-teal-700 bg-teal-50 px-1 rounded font-medium border border-teal-200">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Notice Sent
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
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
                          {sendingRequestId === f.id ? 'Sending...' : requestedFineIds.has(f.id) ? 'Resend' : 'Send Request'}
                        </button>

                        <button
                          onClick={() => setFineForPayment(f)}
                          className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                          title="Receive paper cash tendered at circulation desk"
                        >
                          <Banknote className="w-3.5 h-3.5 text-emerald-600" /> Receive Cash
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pendingFines.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No uncollected fines in the library system.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 5: FINES COLLECTED & RECEIPTS */}
          {activeTab === 'payments' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3">Receipt #</th>
                    <th className="pb-3">Fine Ref</th>
                    <th className="pb-3">Member</th>
                    <th className="pb-3">Method</th>
                    <th className="pb-3">Amount Paid</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3 text-right">Fiscal Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats?.recentPayments?.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-mono font-bold text-slate-800">{p.receiptNumber}</td>
                      <td className="py-3 font-mono text-slate-500">{p.fineNumber}</td>
                      <td className="py-3 text-slate-700 font-semibold">{p.memberName}</td>
                      <td className="py-3 font-bold text-teal-700">
                        <span className="px-2 py-0.5 bg-teal-50 rounded border border-teal-100">
                          {p.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 font-black text-emerald-600 text-sm">₹{Number(p.amountPaid).toFixed(2)}</td>
                      <td className="py-3 text-slate-500">{new Date(p.paymentDate).toLocaleDateString()}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => setReceiptModalFineId(p.fineId)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                        >
                          <Receipt className="w-3.5 h-3.5 text-slate-600" /> View Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recentPayments || stats.recentPayments.length === 0) && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No recent fine payment receipts recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Issues & Returns Trend */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Monthly Circulation Trends</h3>
              <p className="text-xs text-slate-400">Book issues vs book returns</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
              Activity
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.monthlyIssuesAndReturns || []}>
                <defs>
                  <linearGradient id="colorIssue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReturn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="value" name="Issues" stroke="#0d9488" fillOpacity={1} fill="url(#colorIssue)" />
                <Area type="monotone" dataKey="secondaryValue" name="Returns" stroke="#3b82f6" fillOpacity={1} fill="url(#colorReturn)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Popular Categories */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Category-wise Catalog Volume</h3>
              <p className="text-xs text-slate-400">Total books classified per department</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md">
              Catalog
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.popularCategories || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} interval={0} angle={-15} textAnchor="end" height={45} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" name="Books in Category" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Modals */}
      <IssueBookModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        onSuccess={fetchDashboardStats}
      />
      <ReturnBookModal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        onSuccess={fetchDashboardStats}
      />
      <BookFormModal
        isOpen={isAddBookModalOpen}
        onClose={() => setIsAddBookModalOpen(false)}
        onSuccess={fetchDashboardStats}
      />
      <MemberFormModal
        isOpen={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        onSuccess={fetchDashboardStats}
      />
      <PaymentModal
        isOpen={!!fineForPayment}
        onClose={() => setFineForPayment(null)}
        onSuccess={() => {
          fetchDashboardStats();
          fetchPendingFines();
        }}
        fine={fineForPayment}
        isStudentOnline={false}
      />
      <ReceiptModal
        isOpen={!!receiptModalFineId}
        onClose={() => setReceiptModalFineId(null)}
        fineId={receiptModalFineId || undefined}
      />
    </div>
  );
};

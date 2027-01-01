import React, { useState, useEffect, useCallback } from 'react';
import { dashboardApi, circulationApi, reservationApi } from '../../api/services';
import { MemberDashboardStats, BookIssue, Reservation, Fine } from '../../types';
import { DashboardCard } from '../../components/common/DashboardCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PaymentModal } from '../../components/modals/PaymentModal';
import { ReceiptModal } from '../../components/modals/ReceiptModal';
import { useToast } from '../../context/ToastContext';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  RotateCcw,
  DollarSign,
  Search,
  CheckCircle2,
  AlertTriangle,
  History,
  BookmarkCheck,
  Clock,
  X,
  CreditCard,
  ChevronRight,
} from 'lucide-react';

type MemberSection = 'borrowed' | 'reservations' | 'fines';

export const MemberDashboard: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [stats, setStats] = useState<MemberDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Active touched card (switches the data view below on this page)
  const [activeSection, setActiveSection] = useState<MemberSection>('reservations');

  // Renewal state
  const [renewingId, setRenewingId] = useState<number | null>(null);

  // Fine payment modal
  const [selectedFine, setSelectedFine] = useState<Fine | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [receiptModalFineId, setReceiptModalFineId] = useState<number | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const res = await dashboardApi.getMemberStats();
      setStats(res.data.data);
    } catch (e) {
      console.error(e);
      showError('Failed to load member portal records');
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleCardClick = (section: MemberSection) => {
    setActiveSection(section);
    const element = document.getElementById('member-data-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleRequestRenewal = async (issueId: number) => {
    setRenewingId(issueId);
    try {
      await circulationApi.requestRenewal({ issueId });
      showSuccess('Renewal extension requested! Awaiting librarian approval.');
      fetchStats();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Could not request renewal');
    } finally {
      setRenewingId(null);
    }
  };

  const handleCancelReservation = async (id: number) => {
    try {
      await reservationApi.cancelReservation(id);
      showSuccess('Reservation hold cancelled');
      fetchStats();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to cancel reservation');
    }
  };

  const calculateDaysRemaining = (dueDateStr: string) => {
    const due = new Date(dueDateStr).getTime();
    const now = Date.now();
    const diff = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (isLoading) {
    return <LoadingSpinner message="Opening your member portal..." />;
  }

  const borrowedCount = stats?.currentBorrowedBooks?.length || 0;
  const reservationsCount = stats?.activeReservations?.length || 0;
  const finesCount = stats?.unpaidFines?.length || 0;
  const fineBalance = stats?.outstandingFineBalance || 0;

  return (
    <div className="space-y-6">
      {/* Student Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-800 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-300 font-mono">
            STUDENT MEMBER PORTAL • {stats?.memberId}
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold mt-1">Hello, {stats?.memberName}!</h1>
          <p className="text-xs text-slate-300 mt-1">
            Department: {stats?.memberType} • Borrowing Limit: {stats?.currentlyBorrowedCount}/{stats?.maxBooksAllowed} Books Active
          </p>
        </div>

        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs transition shadow-md shadow-teal-500/20 w-fit"
        >
          <Search className="w-4 h-4" /> Browse Book Catalog
        </Link>
      </div>

      {/* Interactive Metric Cards (Clicking switches the detailed view below on this page) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DashboardCard
          title="Currently Borrowed"
          value={`${stats?.currentlyBorrowedCount || 0} / ${stats?.maxBooksAllowed || 4}`}
          subtitle="Books on active loan"
          icon={BookOpen}
          color="teal"
          onClick={() => handleCardClick('borrowed')}
          isActive={activeSection === 'borrowed'}
          actionText="active loans below"
          tooltipData={[
            { label: 'Checked Out', value: stats?.currentlyBorrowedCount || 0 },
            { label: 'Max Quota Allowed', value: stats?.maxBooksAllowed || 4 },
          ]}
        />

        <DashboardCard
          title="Active Reservations"
          value={stats?.activeReservationsCount || 0}
          subtitle="Books held in queue"
          icon={BookmarkCheck}
          color="purple"
          onClick={() => handleCardClick('reservations')}
          isActive={activeSection === 'reservations'}
          actionText="holds below"
          tooltipData={[
            { label: 'Active Holds', value: stats?.activeReservationsCount || 0 },
          ]}
        />

        <DashboardCard
          title="Outstanding Fines"
          value={`₹${fineBalance}`}
          subtitle="Late fees pending settlement"
          icon={DollarSign}
          color={Number(fineBalance) > 0 ? 'rose' : 'emerald'}
          onClick={() => handleCardClick('fines')}
          isActive={activeSection === 'fines'}
          actionText="unpaid fines below"
          tooltipData={[
            { label: 'Unpaid Balance Due', value: `₹${fineBalance}` },
            { label: 'Status', value: Number(fineBalance) > 0 ? 'Payment Required' : 'All Clear' },
          ]}
        />
      </div>

      {/* Dynamic Data Result Section (Changes right below when clicking any of the cards) */}
      <div id="member-data-section" className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Section Header with Navigation Pills */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                {activeSection === 'borrowed' && <BookOpen className="w-4 h-4 text-teal-600" />}
                {activeSection === 'reservations' && <BookmarkCheck className="w-4 h-4 text-purple-600" />}
                {activeSection === 'fines' && <DollarSign className="w-4 h-4 text-rose-600" />}

                {activeSection === 'borrowed' && 'My Currently Borrowed Books'}
                {activeSection === 'reservations' && 'My Active Book Holds & Queue Status'}
                {activeSection === 'fines' && 'My Outstanding Fines & Settlement'}
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 bg-white border border-slate-200 text-slate-700 rounded-md">
                Active Card Data
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeSection === 'borrowed' && 'Manage due dates and submit renewal extension requests'}
              {activeSection === 'reservations' && 'Track your position in line for high-demand titles'}
              {activeSection === 'fines' && 'Clear pending dues online using UPI, Card, or at the desk'}
            </p>
          </div>

          {/* Tab buttons */}
          <div className="flex items-center gap-1.5 bg-slate-200/60 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => handleCardClick('borrowed')}
              className={`px-3 py-1.5 rounded-lg transition text-[11px] flex items-center gap-1.5 ${
                activeSection === 'borrowed'
                  ? 'bg-white text-slate-800 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-600" />
              Loans ({borrowedCount})
            </button>
            <button
              onClick={() => handleCardClick('reservations')}
              className={`px-3 py-1.5 rounded-lg transition text-[11px] flex items-center gap-1.5 ${
                activeSection === 'reservations'
                  ? 'bg-white text-slate-800 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5 text-purple-600" />
              Holds ({reservationsCount})
            </button>
            <button
              onClick={() => handleCardClick('fines')}
              className={`px-3 py-1.5 rounded-lg transition text-[11px] flex items-center gap-1.5 ${
                activeSection === 'fines'
                  ? 'bg-white text-slate-800 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5 text-rose-600" />
              Fines ({finesCount})
            </button>
          </div>
        </div>

        {/* 1. CURRENTLY BORROWED VIEW */}
        {activeSection === 'borrowed' && (
          <div className="divide-y divide-slate-100">
            {stats?.currentBorrowedBooks?.map((issue) => {
              const daysLeft = calculateDaysRemaining(issue.dueDate);
              const isOverdue = daysLeft < 0;

              return (
                <div key={issue.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-20 bg-slate-100 rounded-lg shadow-sm border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                      {issue.bookCover ? (
                        <img src={issue.bookCover} alt={issue.bookTitle} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-teal-600" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{issue.bookTitle}</h4>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        Accession: <strong className="text-teal-700">{issue.accessionNumber}</strong> • Issue #{issue.issueNumber}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 mt-2">
                        <span>Borrowed: {new Date(issue.issueDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className={`font-semibold ${isOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
                          Due Date: {new Date(issue.dueDate).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>Renewals: {issue.renewalCount}/2</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                    {isOverdue ? (
                      <span className="px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-xs font-bold flex items-center gap-1 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5" /> Overdue by {Math.abs(daysLeft)} days
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {daysLeft === 0 ? 'Due Today' : `${daysLeft} days remaining`}
                      </span>
                    )}

                    <button
                      onClick={() => handleRequestRenewal(issue.id)}
                      disabled={renewingId === issue.id || issue.renewalCount >= 2}
                      className="px-3.5 py-1.5 bg-teal-50 hover:bg-teal-100 border border-teal-200 disabled:opacity-50 text-teal-800 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {renewingId === issue.id ? 'Requesting...' : 'Request Renewal Extension'}
                    </button>
                  </div>
                </div>
              );
            })}

            {(!stats?.currentBorrowedBooks || stats.currentBorrowedBooks.length === 0) && (
              <div className="py-16 text-center text-slate-400 text-xs space-y-2">
                <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">You do not have any borrowed books currently.</p>
                <Link to="/catalog" className="inline-block text-teal-600 hover:underline font-bold mt-1">
                  Explore the catalog to borrow books →
                </Link>
              </div>
            )}
          </div>
        )}

        {/* 2. ACTIVE RESERVATIONS VIEW */}
        {activeSection === 'reservations' && (
          <div className="divide-y divide-slate-100">
            {stats?.activeReservations?.map((res) => (
              <div key={res.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-purple-50/20 transition">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-16 bg-purple-50 rounded-lg border border-purple-100 flex items-center justify-center shrink-0">
                    <BookmarkCheck className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{res.bookTitle}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">Hold #{res.reservationNumber}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                      <span>Reserved on: {new Date(res.reservationDate).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="font-bold text-purple-700">Queue Position: #{res.queuePosition}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <StatusBadge status={res.status} />

                  {(res.status === 'PENDING' || res.status === 'APPROVED') && (
                    <button
                      onClick={() => handleCancelReservation(res.id)}
                      className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition"
                    >
                      Cancel Hold
                    </button>
                  )}
                </div>
              </div>
            ))}

            {(!stats?.activeReservations || stats.activeReservations.length === 0) && (
              <div className="py-16 text-center text-slate-400 text-xs space-y-2">
                <BookmarkCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">No active book holds or reservations in queue.</p>
                <Link to="/catalog" className="inline-block text-purple-600 hover:underline font-bold mt-1">
                  Place a hold on unavailable titles →
                </Link>
              </div>
            )}
          </div>
        )}

        {/* 3. OUTSTANDING FINES VIEW */}
        {activeSection === 'fines' && (
          <div className="divide-y divide-slate-100">
            {stats?.unpaidFines?.map((f) => (
              <div key={f.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-rose-50/20 transition">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-800 text-sm">
                      {f.fineType} Penalty • Fine #{f.fineNumber}
                    </h4>
                    <StatusBadge status={f.status} />
                  </div>
                  {f.bookTitle && (
                    <p className="text-xs text-slate-500 mt-0.5">Book: {f.bookTitle}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    Original Amount: ₹{Number(f.amount).toFixed(2)} | Balance Due: <strong className="text-rose-600 font-bold">₹{Number(f.balanceAmount).toFixed(2)}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {f.paidAmount > 0 && (
                    <button
                      onClick={() => setReceiptModalFineId(f.id)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                    >
                      Receipt
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setSelectedFine(f);
                      setIsPaymentModalOpen(true);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-600/20 transition flex items-center gap-1.5"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Pay Online (UPI / Card)
                  </button>
                </div>
              </div>
            ))}

            {(!stats?.unpaidFines || stats.unpaidFines.length === 0) && (
              <div className="py-16 text-center text-emerald-600 text-xs flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="font-bold text-slate-800 text-sm">No outstanding fines on your account!</p>
                <p className="text-slate-400 text-xs">All book borrowing dues and records are fully settled.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setSelectedFine(null);
        }}
        onSuccess={fetchStats}
        fine={selectedFine}
        isStudentOnline={true}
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

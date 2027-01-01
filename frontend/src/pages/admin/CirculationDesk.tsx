import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { circulationApi } from '../../api/services';
import { BookIssue, Renewal } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { IssueBookModal } from '../../components/modals/IssueBookModal';
import { ReturnBookModal } from '../../components/modals/ReturnBookModal';
import { useToast } from '../../context/ToastContext';
import {
  Repeat,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  X,
  Calendar,
} from 'lucide-react';

export const CirculationDesk: React.FC = () => {
  const location = useLocation();
  const { showSuccess, showError } = useToast();

  const isRenewalsPath = location.pathname.includes('renewals');
  const [activeTab, setActiveTab] = useState<'issues' | 'renewals'>(isRenewalsPath ? 'renewals' : 'issues');

  // Issues State
  const [issues, setIssues] = useState<BookIssue[]>([]);
  const [isIssuesLoading, setIsIssuesLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ISSUED');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Renewals State
  const [renewals, setRenewals] = useState<Renewal[]>([]);
  const [isRenewalsLoading, setIsRenewalsLoading] = useState(true);
  const [renewalPage, setRenewalPage] = useState(0);
  const [renewalTotalPages, setRenewalTotalPages] = useState(1);
  const [renewalTotal, setRenewalTotal] = useState(0);

  // Modals
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [issueToReturn, setIssueToReturn] = useState<BookIssue | null>(null);

  useEffect(() => {
    if (location.pathname.includes('renewals')) {
      setActiveTab('renewals');
    }
  }, [location.pathname]);

  const fetchIssues = useCallback(async () => {
    setIsIssuesLoading(true);
    try {
      const res = await circulationApi.searchIssues({
        query: query.trim() || undefined,
        status: selectedStatus || undefined,
        page,
        size: 10,
      });
      setIssues(res.data.data.content);
      setTotalPages(res.data.data.totalPages);
      setTotalElements(res.data.data.totalElements);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load circulation records');
    } finally {
      setIsIssuesLoading(false);
    }
  }, [query, selectedStatus, page, showError]);

  const fetchRenewals = useCallback(async () => {
    setIsRenewalsLoading(true);
    try {
      const res = await circulationApi.getRenewals({
        page: renewalPage,
        size: 10,
      });
      setRenewals(res.data.data.content);
      setRenewalTotalPages(res.data.data.totalPages);
      setRenewalTotal(res.data.data.totalElements);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load renewal requests');
    } finally {
      setIsRenewalsLoading(false);
    }
  }, [renewalPage, showError]);

  useEffect(() => {
    if (activeTab === 'issues') {
      fetchIssues();
    } else {
      fetchRenewals();
    }
  }, [activeTab, fetchIssues, fetchRenewals]);

  const handleQuickReturn = (iss: BookIssue) => {
    setIssueToReturn(iss);
    setIsReturnModalOpen(true);
  };

  const handleProcessRenewal = async (id: number, approve: boolean) => {
    try {
      await circulationApi.processRenewal(id, approve);
      showSuccess(approve ? 'Renewal request approved!' : 'Renewal request rejected');
      fetchRenewals();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to process renewal request');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Circulation Desk</h1>
          <p className="text-xs text-slate-500 mt-1">
            Barcode book checkout, returns, renewals, and overdue fee calculations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsIssueModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <ArrowUpRight className="w-4 h-4" /> Issue Book
          </button>
          <button
            onClick={() => {
              setIssueToReturn(null);
              setIsReturnModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <ArrowDownLeft className="w-4 h-4" /> Return Book
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-6 pt-3 rounded-t-2xl">
        <button
          onClick={() => setActiveTab('issues')}
          className={`flex items-center gap-2 pb-3 px-4 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === 'issues'
              ? 'border-teal-600 text-teal-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Repeat className="w-4 h-4" />
          Active Circulation ({totalElements})
        </button>
        <button
          onClick={() => setActiveTab('renewals')}
          className={`flex items-center gap-2 pb-3 px-4 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === 'renewals'
              ? 'border-teal-600 text-teal-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          Renewal Requests ({renewalTotal})
        </button>
      </div>

      {/* Issues Tab */}
      {activeTab === 'issues' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by issue #, book title, accession #, or patron name..."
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
                className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              >
                <option value="">All Loan Statuses</option>
                <option value="ISSUED">Active Loans (Issued)</option>
                <option value="RETURNED">Returned Books</option>
                <option value="OVERDUE">Overdue Books</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {isIssuesLoading ? (
              <LoadingSpinner message="Scanning circulation records..." />
            ) : issues.length === 0 ? (
              <EmptyState
                title="No circulation records found"
                description="No active loans match the specified filter."
                action={{
                  label: 'Issue a Book',
                  onClick: () => setIsIssueModalOpen(true),
                }}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                      <th className="py-3 px-5">Issue #</th>
                      <th className="py-3 px-5">Book Info</th>
                      <th className="py-3 px-5">Borrower</th>
                      <th className="py-3 px-5">Timeline</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {issues.map((iss) => (
                      <tr key={iss.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3.5 px-5 font-mono font-bold text-slate-800 text-sm">
                          {iss.issueNumber}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="font-semibold text-slate-800 block text-xs">{iss.bookTitle}</span>
                          <span className="text-teal-700 font-mono text-[11px] font-semibold">
                            Acc: {iss.accessionNumber}
                          </span>
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="font-semibold text-slate-800 block">{iss.memberName}</span>
                          <span className="text-slate-400 font-mono text-[11px]">{iss.memberCode}</span>
                        </td>
                        <td className="py-3.5 px-5 text-slate-600">
                          <div className="flex items-center gap-1 text-[11px]">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>Issued: {new Date(iss.issueDate).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1 font-semibold text-slate-700 text-[11px] mt-0.5">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>Due: {new Date(iss.dueDate).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5">
                          <StatusBadge status={iss.status} />
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          {iss.status !== 'RETURNED' && (
                            <button
                              onClick={() => handleQuickReturn(iss)}
                              className="px-3 py-1 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg text-xs font-semibold transition"
                            >
                              Check In / Return
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-500">
                <div>
                  Showing page <span className="font-semibold text-slate-800">{page + 1}</span> of{' '}
                  <span className="font-semibold text-slate-800">{totalPages}</span> ({totalElements} total loans)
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
        </div>
      )}

      {/* Renewals Tab */}
      {activeTab === 'renewals' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {isRenewalsLoading ? (
              <LoadingSpinner message="Loading renewal requests..." />
            ) : renewals.length === 0 ? (
              <EmptyState
                title="No renewal requests"
                description="No borrower renewal extension requests are awaiting action."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                      <th className="py-3 px-5">Renewal #</th>
                      <th className="py-3 px-5">Book & Issue</th>
                      <th className="py-3 px-5">Patron</th>
                      <th className="py-3 px-5">Old Due Date</th>
                      <th className="py-3 px-5">Proposed New Due</th>
                      <th className="py-3 px-5">Status</th>
                      <th className="py-3 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {renewals.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3.5 px-5 font-mono font-bold text-slate-800">
                          {r.renewalNumber}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="font-semibold text-slate-800 block">{r.bookTitle}</span>
                          <span className="text-slate-400 font-mono text-[11px]">Issue #{r.issueNumber}</span>
                        </td>
                        <td className="py-3.5 px-5 font-semibold text-slate-800">
                          {r.memberName}
                        </td>
                        <td className="py-3.5 px-5 text-slate-500">
                          {new Date(r.oldDueDate).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-5 text-teal-700 font-bold">
                          {new Date(r.newDueDate).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-5">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="py-3.5 px-5 text-right space-x-2">
                          {r.status === 'PENDING' ? (
                            <>
                              <button
                                onClick={() => handleProcessRenewal(r.id, true)}
                                className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" /> Approve
                              </button>
                              <button
                                onClick={() => handleProcessRenewal(r.id, false)}
                                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" /> Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-slate-400 text-xs">Processed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {renewalTotalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50 text-xs text-slate-500">
                <div>
                  Showing page <span className="font-semibold text-slate-800">{renewalPage + 1}</span> of{' '}
                  <span className="font-semibold text-slate-800">{renewalTotalPages}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    disabled={renewalPage === 0}
                    onClick={() => setRenewalPage((p) => Math.max(0, p - 1))}
                    className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={renewalPage >= renewalTotalPages - 1}
                    onClick={() => setRenewalPage((p) => p + 1)}
                    className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      <IssueBookModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        onSuccess={fetchIssues}
      />

      <ReturnBookModal
        isOpen={isReturnModalOpen}
        onClose={() => {
          setIsReturnModalOpen(false);
          setIssueToReturn(null);
        }}
        onSuccess={fetchIssues}
        initialIssue={issueToReturn || undefined}
      />
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { memberApi, circulationApi } from '../../api/services';
import { BookIssue } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  BookmarkCheck,
  Calendar,
  Clock,
  RotateCcw,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

export const MyBorrowedBooksPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [activeIssues, setActiveIssues] = useState<BookIssue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [renewingId, setRenewingId] = useState<number | null>(null);

  const fetchBorrowedBooks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await memberApi.getMyHistory();
      setActiveIssues(res.data.data.activeIssues || []);
    } catch (e: any) {
      showError('Failed to load your borrowed books');
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchBorrowedBooks();
  }, [fetchBorrowedBooks]);

  const handleRequestRenewal = async (issueId: number) => {
    setRenewingId(issueId);
    try {
      await circulationApi.requestRenewal({ issueId });
      showSuccess('Renewal request submitted for librarian approval!');
      fetchBorrowedBooks();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Renewal request could not be processed');
    } finally {
      setRenewingId(null);
    }
  };

  const calculateDaysLeft = (dueDateStr: string) => {
    const due = new Date(dueDateStr).getTime();
    const today = new Date().setHours(0, 0, 0, 0);
    const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">My Active Loans</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track books currently in your possession, remaining due dates, and renewal privileges
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 bg-teal-50 border border-teal-200 text-teal-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <BookmarkCheck className="w-4 h-4 text-teal-600" />
            {activeIssues.length} Books Checked Out
          </span>
        </div>
      </div>

      {/* Main Content */}
      {isLoading ? (
        <div className="py-24">
          <LoadingSpinner message="Retrieving borrowed books..." />
        </div>
      ) : activeIssues.length === 0 ? (
        <EmptyState
          icon={BookmarkCheck}
          title="No books currently checked out"
          description="Browse the catalog to discover and borrow textbooks, novels, and journals."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeIssues.map((issue) => {
            const daysLeft = calculateDaysLeft(issue.dueDate);
            const isOverdue = daysLeft < 0;
            const isDueToday = daysLeft === 0;

            return (
              <div
                key={issue.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-16 bg-slate-100 rounded-lg border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                        {issue.bookCover ? (
                          <img
                            src={issue.bookCover}
                            alt={issue.bookTitle}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <BookOpen className="w-6 h-6 text-teal-600" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm leading-snug">
                          {issue.bookTitle}
                        </h3>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">
                          Acc No: <span className="text-teal-700 font-semibold">{issue.accessionNumber}</span>
                        </p>
                        <p className="text-[11px] text-slate-400">Issue #{issue.issueNumber}</p>
                      </div>
                    </div>

                    <StatusBadge status={issue.status} />
                  </div>

                  {/* Dates & Countdown */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2 mb-4">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Issued: {new Date(issue.issueDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Due: {new Date(issue.dueDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        Renewals: <strong className="text-slate-800">{issue.renewalCount}</strong>
                      </span>

                      {isOverdue ? (
                        <span className="px-2.5 py-0.5 bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[11px] rounded-full flex items-center gap-1 animate-pulse">
                          <AlertTriangle className="w-3 h-3" />
                          Overdue by {Math.abs(daysLeft)} {Math.abs(daysLeft) === 1 ? 'day' : 'days'}
                        </span>
                      ) : isDueToday ? (
                        <span className="px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-700 font-bold text-[11px] rounded-full">
                          Due Today!
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px] rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          {daysLeft} days remaining
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => handleRequestRenewal(issue.id)}
                    disabled={renewingId === issue.id}
                    className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-teal-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {renewingId === issue.id ? 'Submitting Renewal...' : 'Request Renewal Extension'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

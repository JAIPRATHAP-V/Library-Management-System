import React, { useState, useEffect, useCallback } from 'react';
import { memberApi } from '../../api/services';
import { BookIssue } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  History,
  BookOpen,
  Calendar,
  CheckCircle2,
  DollarSign,
  Search,
} from 'lucide-react';

export const BorrowingHistoryPage: React.FC = () => {
  const { showError } = useToast();
  const [pastIssues, setPastIssues] = useState<BookIssue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');

  const fetchHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await memberApi.getMyHistory();
      setPastIssues(res.data.data.pastIssues || []);
    } catch (e: any) {
      showError('Failed to load past borrowing history');
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const filteredHistory = pastIssues.filter(
    (item) =>
      item.bookTitle.toLowerCase().includes(query.toLowerCase()) ||
      item.accessionNumber.toLowerCase().includes(query.toLowerCase()) ||
      item.issueNumber.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Borrowing History</h1>
          <p className="text-xs text-slate-500 mt-1">
            Complete lifetime ledger of all books returned, historical loan periods, and settled records
          </p>
        </div>
        <div>
          <span className="px-3.5 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <History className="w-4 h-4 text-slate-500" />
            {pastIssues.length} Completed Returns
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search history by title, accession number, or issue number..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          />
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-24">
            <LoadingSpinner message="Retrieving borrowing records..." />
          </div>
        ) : filteredHistory.length === 0 ? (
          <EmptyState
            icon={History}
            title="No past returns recorded"
            description="Your completed loans and returned books will appear here once checked back in."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-6">Issue #</th>
                  <th className="py-3 px-6">Book Title</th>
                  <th className="py-3 px-6">Accession No</th>
                  <th className="py-3 px-6">Issue Date</th>
                  <th className="py-3 px-6">Return Date</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Fine Incurred</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-6 font-mono text-xs text-slate-500">
                      {item.issueNumber}
                    </td>
                    <td className="py-3.5 px-6 font-semibold text-slate-800">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-slate-400" />
                        {item.bookTitle}
                      </div>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-xs text-teal-700 font-semibold">
                      {item.accessionNumber}
                    </td>
                    <td className="py-3.5 px-6 text-xs text-slate-600">
                      {new Date(item.issueDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-6 text-xs text-slate-600 font-medium">
                      {item.returnDate ? new Date(item.returnDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-6">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono text-xs">
                      {item.calculatedFine && item.calculatedFine > 0 ? (
                        <span className="text-rose-600 font-bold">
                          ₹{item.calculatedFine.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-semibold">₹0.00</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { memberApi } from '../../api/services';
import { Member, MemberStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { MemberFormModal } from '../../components/modals/MemberFormModal';
import { IssueBookModal } from '../../components/modals/IssueBookModal';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Eye,
  Edit2,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight,
  X,
  History,
} from 'lucide-react';

export const MemberManagement: React.FC = () => {
  const { isAdmin, isLibrarian } = useAuth();
  const { showSuccess, showError } = useToast();

  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [query, setQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<Member | null>(null);

  // Issue modal for member
  const [memberForIssue, setMemberForIssue] = useState<Member | null>(null);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);

  // Member History Modal
  const [historyMember, setHistoryMember] = useState<any>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const fetchMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await memberApi.getMembers({
        query: query.trim() || undefined,
        status: selectedStatus || undefined,
        page,
        size: 10,
      });
      setMembers(res.data.data.content);
      setTotalPages(res.data.data.totalPages);
      setTotalElements(res.data.data.totalElements);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to fetch library members');
    } finally {
      setIsLoading(false);
    }
  }, [query, selectedStatus, page, showError]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleToggleStatus = async (m: Member) => {
    const nextStatus: MemberStatus = m.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await memberApi.changeStatus(m.id, nextStatus);
      showSuccess(`Member ${m.memberId} status changed to ${nextStatus}`);
      fetchMembers();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to update member status');
    }
  };

  const handleViewHistory = async (memberId: number) => {
    setIsLoadingHistory(true);
    try {
      const res = await memberApi.getMemberHistory(memberId);
      setHistoryMember(res.data.data);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load member history');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Member Directory & Accounts</h1>
          <p className="text-xs text-slate-500 mt-1">
            Total {totalElements} registered students, faculty, and general library members
          </p>
        </div>

        {(isAdmin || isLibrarian) && (
          <button
            onClick={() => {
              setMemberToEdit(null);
              setIsFormModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm transition w-fit"
          >
            <UserPlus className="w-4 h-4" /> Register New Member
          </button>
        )}
      </div>

      {/* Filter toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Member ID, full name, email, or department..."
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
            <option value="">All Account Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <LoadingSpinner message="Searching member directory..." />
        ) : members.length === 0 ? (
          <EmptyState
            title="No members found"
            description="No members match the search query or status filter."
            action={{
              label: 'Add Member',
              onClick: () => {
                setMemberToEdit(null);
                setIsFormModalOpen(true);
              },
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-5">Member ID</th>
                  <th className="py-3 px-5">Patron Name</th>
                  <th className="py-3 px-5">Department & Course</th>
                  <th className="py-3 px-5">Type</th>
                  <th className="py-3 px-5">Active Loans</th>
                  <th className="py-3 px-5">Unpaid Fines</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-800 text-sm">
                      {m.memberId}
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-slate-800">{m.fullName}</div>
                      <div className="text-slate-400 text-xs">{m.email}</div>
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="font-medium text-slate-700">{m.department || 'N/A'}</span>
                      <span className="text-slate-400 block text-[11px]">{m.courseDesignation}</span>
                    </td>

                    <td className="py-3.5 px-5 font-bold text-slate-600">
                      {m.memberType}
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="font-bold text-teal-700">{m.activeIssuesCount}</span>
                      <span className="text-slate-400"> / {m.maxBooksAllowed}</span>
                    </td>

                    <td className="py-3.5 px-5">
                      {Number(m.outstandingFines) > 0 ? (
                        <span className="font-bold text-rose-600">₹{m.outstandingFines}</span>
                      ) : (
                        <span className="text-slate-400">₹0</span>
                      )}
                    </td>

                    <td className="py-3.5 px-5">
                      <StatusBadge status={m.status} />
                    </td>

                    <td className="py-3.5 px-5 text-right space-x-1">
                      <button
                        onClick={() => handleViewHistory(m.id)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="View Borrowing & Fine History"
                      >
                        <History className="w-4 h-4 text-purple-600" />
                      </button>

                      {m.status === 'ACTIVE' && (
                        <button
                          onClick={() => {
                            setMemberForIssue(m);
                            setIsIssueModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition"
                          title="Issue Book to Member"
                        >
                          <ArrowUpRight className="w-4 h-4 text-teal-600" />
                        </button>
                      )}

                      {(isAdmin || isLibrarian) && (
                        <button
                          onClick={() => {
                            setMemberToEdit(m);
                            setIsFormModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                          title="Edit Member Profile"
                        >
                          <Edit2 className="w-4 h-4 text-blue-600" />
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => handleToggleStatus(m)}
                          className={`p-1.5 rounded-lg transition ${
                            m.status === 'ACTIVE'
                              ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                              : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={m.status === 'ACTIVE' ? 'Suspend Member' : 'Activate Member'}
                        >
                          <ShieldAlert className="w-4 h-4" />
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
              <span className="font-semibold text-slate-800">{totalPages}</span> ({totalElements} total members)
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

      {/* Member Form Modal */}
      <MemberFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={fetchMembers}
        memberToEdit={memberToEdit}
      />

      {/* Issue Modal with initial member */}
      <IssueBookModal
        isOpen={isIssueModalOpen}
        onClose={() => {
          setIsIssueModalOpen(false);
          setMemberForIssue(null);
        }}
        onSuccess={fetchMembers}
        initialMemberId={memberForIssue?.id}
      />

      {/* History Modal */}
      {historyMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">
                  History for {historyMember.member.fullName} ({historyMember.member.memberId})
                </h3>
                <p className="text-xs text-slate-500">
                  {historyMember.member.department} • Active Loans: {historyMember.currentIssues?.length || 0}
                </p>
              </div>
              <button onClick={() => setHistoryMember(null)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {/* Current loans */}
              <div>
                <h4 className="font-bold text-slate-700 uppercase tracking-wider mb-2">Current Active Loans</h4>
                {historyMember.currentIssues?.length === 0 ? (
                  <p className="text-slate-400 italic">No active loans.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {historyMember.currentIssues.map((i: any) => (
                      <div key={i.id} className="p-3 flex justify-between items-center hover:bg-slate-50">
                        <div>
                          <span className="font-semibold text-slate-800">{i.bookTitle}</span> ({i.accessionNumber})
                          <span className="text-slate-400 block mt-0.5">
                            Issue #: {i.issueNumber} • Due: {new Date(i.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                        <StatusBadge status={i.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Past loans */}
              <div>
                <h4 className="font-bold text-slate-700 uppercase tracking-wider mb-2">Past Returned Loans</h4>
                {historyMember.pastIssues?.length === 0 ? (
                  <p className="text-slate-400 italic">No past returns recorded.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {historyMember.pastIssues.map((i: any) => (
                      <div key={i.id} className="p-3 flex justify-between items-center hover:bg-slate-50">
                        <div>
                          <span className="font-semibold text-slate-800">{i.bookTitle}</span>
                          <span className="text-slate-400 block mt-0.5">
                            Returned on {i.returnDate ? new Date(i.returnDate).toLocaleDateString() : 'N/A'}
                          </span>
                        </div>
                        <StatusBadge status="RETURNED" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Fines */}
              <div>
                <h4 className="font-bold text-slate-700 uppercase tracking-wider mb-2">Fines Ledger</h4>
                {historyMember.fines?.length === 0 ? (
                  <p className="text-slate-400 italic">No fines recorded.</p>
                ) : (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {historyMember.fines.map((f: any) => (
                      <div key={f.id} className="p-3 flex justify-between items-center hover:bg-slate-50">
                        <div>
                          <span className="font-semibold text-slate-800">Fine #{f.fineNumber}</span> ({f.fineType})
                          <span className="text-slate-400 block mt-0.5">
                            Total: ₹{f.amount} • Balance: ₹{f.balanceAmount}
                          </span>
                        </div>
                        <StatusBadge status={f.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setHistoryMember(null)}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { circulationApi, memberApi, copyApi } from '../../api/services';
import { Member, BookCopy } from '../../types';
import { useToast } from '../../context/ToastContext';
import { X, Search, CheckCircle2, User, BookOpen } from 'lucide-react';

interface IssueBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialMemberId?: number;
  initialCopyId?: number;
}

export const IssueBookModal: React.FC<IssueBookModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMemberId,
  initialCopyId,
}) => {
  const { showSuccess, showError } = useToast();

  const [memberQuery, setMemberQuery] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const [copyQuery, setCopyQuery] = useState('');
  const [copies, setCopies] = useState<BookCopy[]>([]);
  const [selectedCopy, setSelectedCopy] = useState<BookCopy | null>(null);

  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialMemberId) {
      memberApi.getMemberById(initialMemberId).then((res) => setSelectedMember(res.data.data)).catch(console.error);
    }
    if (initialCopyId) {
      copyApi.getCopyById(initialCopyId).then((res) => setSelectedCopy(res.data.data)).catch(console.error);
    }
  }, [initialMemberId, initialCopyId]);

  const searchMembers = async () => {
    if (!memberQuery.trim()) return;
    try {
      const res = await memberApi.getMembers({ query: memberQuery.trim(), status: 'ACTIVE', size: 5 });
      setMembers(res.data.data.content);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Error searching members');
    }
  };

  const searchCopies = async () => {
    if (!copyQuery.trim()) return;
    try {
      const res = await copyApi.searchCopies({ query: copyQuery.trim(), status: 'AVAILABLE', size: 5 });
      setCopies(res.data.data.content);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Error searching book copies');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember) {
      showError('Please select a library member');
      return;
    }
    if (!selectedCopy) {
      showError('Please select an available book copy');
      return;
    }

    setIsSubmitting(true);
    try {
      await circulationApi.issueBook({
        memberId: selectedMember.id,
        bookCopyId: selectedCopy.id,
        notes,
      });
      showSuccess(`Book issued successfully to ${selectedMember.fullName}!`);
      onSuccess();
      onClose();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to issue book');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
          <div>
            <h3 className="font-bold text-slate-800 text-lg">Issue Book to Member</h3>
            <p className="text-xs text-slate-500">Record a new book checkout transaction</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Member Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              1. Select Library Member
            </label>
            {selectedMember ? (
              <div className="flex items-center justify-between p-3 bg-teal-50 border border-teal-200 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-sm">
                    {selectedMember.fullName.charAt(0)}
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-800 text-sm">{selectedMember.fullName}</h5>
                    <p className="text-xs text-slate-500">
                      {selectedMember.memberId} • {selectedMember.department} • Active Loans: {selectedMember.activeIssuesCount}/{selectedMember.maxBooksAllowed}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="text-xs text-teal-700 font-semibold hover:underline"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Search by member ID, name, or email..."
                    value={memberQuery}
                    onChange={(e) => setMemberQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), searchMembers())}
                    className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={searchMembers}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-xl transition flex items-center gap-1.5"
                  >
                    <Search className="w-4 h-4" /> Find
                  </button>
                </div>

                {members.length > 0 && (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-40 overflow-y-auto shadow-sm">
                    {members.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => setSelectedMember(m)}
                        className="p-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{m.fullName}</span> ({m.memberId})
                          <span className="text-slate-500 block">{m.email} • {m.department}</span>
                        </div>
                        <span className="text-teal-600 font-medium">Select</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Book Copy Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              2. Select Available Book Copy
            </label>
            {selectedCopy ? (
              <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-slate-800 text-sm">{selectedCopy.bookTitle}</h5>
                    <p className="text-xs text-slate-500">
                      Accession: <span className="font-mono font-medium">{selectedCopy.accessionNumber}</span> • Shelf: {selectedCopy.shelfLocation || 'N/A'} • Condition: {selectedCopy.condition}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCopy(null)}
                  className="text-xs text-emerald-700 font-semibold hover:underline"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Search by accession number, title, or barcode..."
                    value={copyQuery}
                    onChange={(e) => setCopyQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), searchCopies())}
                    className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={searchCopies}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-xl transition flex items-center gap-1.5"
                  >
                    <Search className="w-4 h-4" /> Find
                  </button>
                </div>

                {copies.length > 0 && (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-40 overflow-y-auto shadow-sm">
                    {copies.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setSelectedCopy(c)}
                        className="p-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{c.bookTitle}</span>
                          <span className="text-slate-500 block font-mono">
                            {c.accessionNumber} • Shelf: {c.shelfLocation}
                          </span>
                        </div>
                        <span className="text-emerald-600 font-medium">Select</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              3. Notes / Circulation Remarks (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Special reference loan, checked barcode sticker..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 space-y-1">
            <div className="flex justify-between">
              <span>Standard Loan Period:</span>
              <span className="font-semibold text-slate-800">14 Days</span>
            </div>
            <div className="flex justify-between">
              <span>Expected Due Date:</span>
              <span className="font-semibold text-teal-700">
                {new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedMember || !selectedCopy}
              className="px-5 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:pointer-events-none rounded-xl shadow-sm transition"
            >
              {isSubmitting ? 'Issuing Book...' : 'Confirm Book Issue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

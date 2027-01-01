import React, { useState, useEffect } from 'react';
import { Book, BookCopy } from '../../types';
import { copyApi, reservationApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../common/StatusBadge';
import { X, Calendar, BookmarkCheck, Boxes, MapPin, Tag, Building2, User } from 'lucide-react';

interface BookDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: Book | null;
  onIssueClick?: (copyId?: number) => void;
}

export const BookDetailsModal: React.FC<BookDetailsModalProps> = ({
  isOpen,
  onClose,
  book,
  onIssueClick,
}) => {
  const { isAuthenticated, isMember, isAdmin, isLibrarian } = useAuth();
  const { showSuccess, showError } = useToast();
  const [copies, setCopies] = useState<BookCopy[]>([]);
  const [isLoadingCopies, setIsLoadingCopies] = useState(false);
  const [isReserving, setIsReserving] = useState(false);

  useEffect(() => {
    if (book?.id) {
      setIsLoadingCopies(true);
      copyApi
        .getCopiesByBook(book.id)
        .then((res) => setCopies(res.data.data))
        .catch(console.error)
        .finally(() => setIsLoadingCopies(false));
    }
  }, [book]);

  const handleReserve = async () => {
    if (!book) return;
    setIsReserving(true);
    try {
      await reservationApi.reserveBook({ bookId: book.id });
      showSuccess(`Book "${book.title}" reserved successfully! You'll be notified when ready.`);
      onClose();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to reserve book');
    } finally {
      setIsReserving(false);
    }
  };

  if (!isOpen || !book) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <StatusBadge status={book.status} />
            <span className="text-xs text-slate-500 font-mono">ISBN: {book.isbn}</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Main Top Banner */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <img
              src={book.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60'}
              alt={book.title}
              className="w-28 h-40 object-cover rounded-xl shadow-md border border-slate-200 flex-shrink-0 mx-auto sm:mx-0"
            />
            <div className="space-y-2 flex-1">
              <h3 className="text-xl font-bold text-slate-900 leading-snug">{book.title}</h3>
              <p className="text-sm text-teal-700 font-medium">
                {book.authors && book.authors.length > 0
                  ? book.authors.map((a) => a.name).join(', ')
                  : 'Unknown Author'}
              </p>

              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 pt-1">
                {book.categoryName && (
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-slate-400" /> {book.categoryName}
                  </span>
                )}
                {book.publisherName && (
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" /> {book.publisherName}
                  </span>
                )}
                {book.publicationYear && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> {book.publicationYear}
                  </span>
                )}
                {book.shelfLocation && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {book.shelfLocation}
                  </span>
                )}
              </div>

              {/* Availability Stats Bar */}
              <div className="mt-3 p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block">Available Copies:</span>
                  <span className="text-base font-bold text-teal-700">
                    {book.availableCopies} <span className="text-xs font-normal text-slate-400">/ {book.totalCopies} total</span>
                  </span>
                </div>
                {book.price && (
                  <div className="text-right">
                    <span className="text-slate-500 block">Catalog Price:</span>
                    <span className="text-sm font-semibold text-slate-800">₹{book.price}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          {book.description && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Description</h4>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                {book.description}
              </p>
            </div>
          )}

          {/* Physical Inventory Copies */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Boxes className="w-4 h-4 text-slate-400" /> Physical Copies ({copies.length})
              </h4>
            </div>

            {isLoadingCopies ? (
              <div className="p-4 text-center text-xs text-slate-500">Loading copy details...</div>
            ) : copies.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
                No physical copies currently registered for this title.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden text-xs">
                {copies.map((c) => (
                  <div key={c.id} className="p-3 flex items-center justify-between hover:bg-slate-50">
                    <div>
                      <span className="font-mono font-bold text-slate-800">{c.accessionNumber}</span>
                      <span className="text-slate-500 block">
                        Shelf: {c.shelfLocation || 'N/A'} • Condition: {c.condition}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={c.status} size="sm" />
                      {(isAdmin || isLibrarian) && c.status === 'AVAILABLE' && onIssueClick && (
                        <button
                          onClick={() => {
                            onClose();
                            onIssueClick(c.id);
                          }}
                          className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium"
                        >
                          Issue Copy
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleReserve}
                disabled={isReserving}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition shadow-sm flex items-center gap-1.5"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-teal-600" />
                {isReserving ? 'Reserving...' : 'Reserve This Book'}
              </button>
            )}

            {(isAdmin || isLibrarian) && book.availableCopies > 0 && onIssueClick && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onIssueClick();
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition shadow-sm"
              >
                Issue to Member
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { bookApi, categoryApi, reservationApi } from '../../api/services';
import { Book, Category } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { BookDetailsModal } from '../../components/modals/BookDetailsModal';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  BookOpen,
  Filter,
  BookmarkCheck,
  MapPin,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  Info,
  CheckCircle,
} from 'lucide-react';

export const BrowseCatalogPage: React.FC = () => {
  const { isMember } = useAuth();
  const { showSuccess, showError } = useToast();

  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modals
  const [viewingBook, setViewingBook] = useState<Book | null>(null);
  const [reservingBook, setReservingBook] = useState<Book | null>(null);
  const [reserveNotes, setReserveNotes] = useState('');
  const [isReserving, setIsReserving] = useState(false);

  // Fetch Categories
  useEffect(() => {
    categoryApi
      .getAll()
      .then((res) => setCategories(res.data.data))
      .catch(() => {});
  }, []);

  // Fetch Books
  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await bookApi.getBooks({
        query: searchQuery.trim() || undefined,
        categoryId: selectedCategory ? Number(selectedCategory) : undefined,
        status: onlyAvailable ? 'AVAILABLE' : undefined,
        page,
        size: 12,
      });
      setBooks(res.data.data.content);
      setTotalPages(res.data.data.totalPages);
      setTotalElements(res.data.data.totalElements);
    } catch (e: any) {
      showError('Failed to load books catalog');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedCategory, onlyAvailable, page, showError]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleConfirmReservation = async () => {
    if (!reservingBook) return;
    setIsReserving(true);
    try {
      await reservationApi.reserveBook({
        bookId: reservingBook.id,
        notes: reserveNotes.trim() || undefined,
      });
      showSuccess(`Successfully placed a hold on "${reservingBook.title}"!`);
      setReservingBook(null);
      setReserveNotes('');
      fetchBooks();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to place reservation hold');
    } finally {
      setIsReserving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 rounded-2xl p-8 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-teal-200 border border-white/10 inline-block mb-3">
            Online Public Access Catalog (OPAC)
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Explore Library Literature</h1>
          <p className="text-teal-100 text-sm mt-2 leading-relaxed">
            Search across our collection of {totalElements} cataloged titles. Check physical copy
            availability across shelf locations and reserve high-demand books.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, author name, or ISBN..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          />
        </div>

        {/* Category Dropdown */}
        <div className="w-full md:w-56">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(0);
            }}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Available only toggle */}
        <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-slate-600 whitespace-nowrap px-2">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => {
              setOnlyAvailable(e.target.checked);
              setPage(0);
            }}
            className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
          />
          Available Now
        </label>
      </div>

      {/* Books Grid */}
      {isLoading ? (
        <div className="py-24">
          <LoadingSpinner message="Searching catalog..." />
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No books match your criteria"
          description="Try broadening your search term or selecting a different category."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {books.map((book) => {
            const hasCopies = book.availableCopies > 0;
            return (
              <div
                key={book.id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md hover:border-teal-200 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Book Cover Banner */}
                  <div className="h-44 bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden flex items-center justify-center p-4">
                    {book.coverImage ? (
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="h-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-20 h-28 bg-white/80 rounded-lg shadow-sm border border-slate-200 flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                        <BookOpen className="w-8 h-8 text-teal-600 mb-1" />
                        <span className="text-[9px] font-bold line-clamp-2 text-slate-600 leading-tight">
                          {book.title}
                        </span>
                      </div>
                    )}

                    {/* Category badge */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2 py-0.5 bg-slate-900/80 backdrop-blur-md text-white rounded-md text-[10px] font-semibold tracking-wide">
                        {book.categoryName || 'General'}
                      </span>
                    </div>

                    {/* Availability pill */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm ${
                          hasCopies
                            ? 'bg-emerald-500 text-white'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        {hasCopies ? `${book.availableCopies} Copies Available` : 'All Issued'}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-slate-800 text-sm line-clamp-2 group-hover:text-teal-700 transition-colors">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      by{' '}
                      <span className="font-medium text-slate-700">
                        {book.authors?.map((a) => a.name).join(', ') || 'Unknown Author'}
                      </span>
                    </p>

                    <div className="pt-2 flex flex-wrap gap-y-1 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1 mr-3">
                        <Layers className="w-3 h-3 text-slate-400" />
                        {book.totalCopies} Total Copies
                      </span>
                      {book.shelfLocation && (
                        <span className="flex items-center gap-1 mr-3">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          Shelf {book.shelfLocation}
                        </span>
                      )}
                      {book.publicationYear && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {book.publicationYear}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-4 pt-0 border-t border-slate-50 mt-2 flex items-center gap-2">
                  <button
                    onClick={() => setViewingBook(book)}
                    className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Info className="w-3.5 h-3.5" />
                    Details
                  </button>

                  <button
                    onClick={() => setReservingBook(book)}
                    className={`flex-1 py-2 px-3 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                      hasCopies
                        ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-teal-600/20'
                        : 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                    }`}
                  >
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    {hasCopies ? 'Hold / Reserve' : 'Join Queue'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-4 flex items-center justify-between shadow-sm">
          <span className="text-xs text-slate-500">
            Showing page <span className="font-semibold">{page + 1}</span> of{' '}
            <span className="font-semibold">{totalPages}</span> ({totalElements} books)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Book Details Modal */}
      {viewingBook && (
        <BookDetailsModal
          isOpen={!!viewingBook}
          book={viewingBook}
          onClose={() => setViewingBook(null)}
        />
      )}

      {/* Hold / Reservation Modal */}
      {reservingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <BookmarkCheck className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-slate-800">Place Book Reservation Hold</h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-teal-50/60 border border-teal-100 rounded-xl p-3 flex gap-3">
                <div className="w-12 h-16 bg-white rounded border border-teal-100 shadow-sm flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{reservingBook.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    by {reservingBook.authors?.map((a) => a.name).join(', ')}
                  </p>
                  <p className="text-[11px] text-teal-700 font-semibold mt-1">
                    ISBN: {reservingBook.isbn}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Note for Librarian
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Needed for semester research project..."
                  value={reserveNotes}
                  onChange={(e) => setReserveNotes(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                📌 <strong>Hold Policy:</strong> Once approved, the book will be held at the Circulation
                Desk for pickup within 3 days before passing to the next borrower in queue.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReservingBook(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReservation}
                  disabled={isReserving}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-teal-600/20 disabled:opacity-50"
                >
                  {isReserving ? 'Confirming...' : 'Confirm Hold'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

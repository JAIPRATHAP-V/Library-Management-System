import React, { useState, useEffect, useCallback } from 'react';
import { bookApi, categoryApi } from '../../api/services';
import { Book, Category, BookStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { BookFormModal } from '../../components/modals/BookFormModal';
import { BookDetailsModal } from '../../components/modals/BookDetailsModal';
import { IssueBookModal } from '../../components/modals/IssueBookModal';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  Boxes,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export const BookManagement: React.FC = () => {
  const { isAdmin, isLibrarian } = useAuth();
  const { showSuccess, showError } = useToast();
  const [searchParams] = useSearchParams();

  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modals
  const [selectedBookForDetails, setSelectedBookForDetails] = useState<Book | null>(null);
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Issue shortcut modal
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);

  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await bookApi.getBooks({
        query: query.trim() || undefined,
        categoryId: selectedCategory ? Number(selectedCategory) : undefined,
        status: selectedStatus || undefined,
        onlyAvailable: onlyAvailable || undefined,
        page,
        size: 10,
        sort: 'id,desc',
      });
      setBooks(res.data.data.content);
      setTotalPages(res.data.data.totalPages);
      setTotalElements(res.data.data.totalElements);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to fetch catalog books');
    } finally {
      setIsLoading(false);
    }
  }, [query, selectedCategory, selectedStatus, onlyAvailable, page, showError]);

  useEffect(() => {
    categoryApi.getAll().then((res) => setCategories(res.data.data)).catch(console.error);
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleDeleteBook = async () => {
    if (!bookToDelete) return;
    setIsDeleting(true);
    try {
      await bookApi.deleteBook(bookToDelete.id);
      showSuccess(`Book "${bookToDelete.title}" deleted from catalog`);
      setBookToDelete(null);
      fetchBooks();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Cannot delete book with active loans');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Book Catalog Management</h1>
          <p className="text-xs text-slate-500 mt-1">
            Total of {totalElements} library titles recorded in the database
          </p>
        </div>

        {(isAdmin || isLibrarian) && (
          <button
            onClick={() => {
              setSelectedBookForEdit(null);
              setIsFormModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm transition w-fit"
          >
            <Plus className="w-4 h-4" /> Add New Book
          </button>
        )}
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, ISBN, author, or keyword..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
          >
            <option value="">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none px-2 py-1">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => {
                setOnlyAvailable(e.target.checked);
                setPage(0);
              }}
              className="rounded text-teal-600 focus:ring-teal-500"
            />
            Available only
          </label>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <LoadingSpinner message="Searching catalog database..." />
        ) : books.length === 0 ? (
          <EmptyState
            title="No matching books found"
            description="Try modifying search keywords or category filters."
            action={
              isAdmin
                ? {
                    label: 'Add First Book',
                    onClick: () => {
                      setSelectedBookForEdit(null);
                      setIsFormModalOpen(true);
                    },
                  }
                : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-5">Book</th>
                  <th className="py-3 px-5">ISBN</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Shelf Location</th>
                  <th className="py-3 px-5">Copies (Avail / Total)</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {books.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60'}
                          alt={b.title}
                          className="w-10 h-14 object-cover rounded shadow-sm border border-slate-200 flex-shrink-0"
                        />
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm leading-snug line-clamp-1">{b.title}</h4>
                          <span className="text-slate-500 text-xs block">
                            {b.authors?.map((a) => a.name).join(', ') || 'Unknown Author'} • {b.publicationYear}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-5 font-mono text-slate-600 font-medium">{b.isbn}</td>

                    <td className="py-3.5 px-5">
                      <span className="font-medium text-slate-700">{b.categoryName || 'General'}</span>
                    </td>

                    <td className="py-3.5 px-5 font-medium text-slate-600">{b.shelfLocation || 'N/A'}</td>

                    <td className="py-3.5 px-5">
                      <span className="font-bold text-teal-700">{b.availableCopies}</span>
                      <span className="text-slate-400"> / {b.totalCopies}</span>
                    </td>

                    <td className="py-3.5 px-5">
                      <StatusBadge status={b.status} />
                    </td>

                    <td className="py-3.5 px-5 text-right space-x-1">
                      <button
                        onClick={() => setSelectedBookForDetails(b)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="View Details & Physical Copies"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <Link
                        to={`/admin/inventory?bookId=${b.id}`}
                        className="inline-block p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                        title="Manage Physical Copies"
                      >
                        <Boxes className="w-4 h-4 text-teal-600" />
                      </Link>

                      {(isAdmin || isLibrarian) && (
                        <button
                          onClick={() => {
                            setSelectedBookForEdit(b);
                            setIsFormModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                          title="Edit Book Details"
                        >
                          <Edit2 className="w-4 h-4 text-blue-600" />
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => setBookToDelete(b)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete Book"
                        >
                          <Trash2 className="w-4 h-4 text-rose-500" />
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
              <span className="font-semibold text-slate-800">{totalPages}</span> ({totalElements} total books)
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

      {/* Modals */}
      <BookFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={fetchBooks}
        bookToEdit={selectedBookForEdit}
      />

      <BookDetailsModal
        isOpen={!!selectedBookForDetails}
        onClose={() => setSelectedBookForDetails(null)}
        book={selectedBookForDetails}
        onIssueClick={() => {
          setSelectedBookForDetails(null);
          setIsIssueModalOpen(true);
        }}
      />

      <IssueBookModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        onSuccess={fetchBooks}
      />

      <ConfirmationModal
        isOpen={!!bookToDelete}
        title="Delete Book from Catalog"
        message={`Are you sure you want to delete "${bookToDelete?.title}"? All physical copy records and inventory links for this book will be removed.`}
        confirmLabel="Delete Title"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteBook}
        onCancel={() => setBookToDelete(null)}
      />
    </div>
  );
};

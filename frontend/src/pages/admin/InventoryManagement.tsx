import React, { useState, useEffect, useCallback } from 'react';
import { copyApi, bookApi } from '../../api/services';
import { BookCopy, CopyStatus, BookCondition, Book } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
  Boxes,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  X,
  Save,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

export const InventoryManagement: React.FC = () => {
  const { isAdmin, isLibrarian } = useAuth();
  const { showSuccess, showError } = useToast();
  const [searchParams] = useSearchParams();

  const [copies, setCopies] = useState<BookCopy[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [query, setQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [bookIdParam, setBookIdParam] = useState<number | undefined>(
    searchParams.get('bookId') ? Number(searchParams.get('bookId')) : undefined
  );
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Add / Edit Copy Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copyToEdit, setCopyToEdit] = useState<BookCopy | null>(null);
  const [booksList, setBooksList] = useState<Book[]>([]);

  // Form fields
  const [bookId, setBookId] = useState<number | ''>('');
  const [accessionNumber, setAccessionNumber] = useState('');
  const [shelfLocation, setShelfLocation] = useState('');
  const [condition, setCondition] = useState<BookCondition>('GOOD');
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('AVAILABLE');
  const [price, setPrice] = useState('0');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal
  const [copyToDelete, setCopyToDelete] = useState<BookCopy | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCopies = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await copyApi.searchCopies({
        query: query.trim() || undefined,
        status: selectedStatus || undefined,
        bookId: bookIdParam || undefined,
        page,
        size: 10,
      });
      setCopies(res.data.data.content);
      setTotalPages(res.data.data.totalPages);
      setTotalElements(res.data.data.totalElements);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load physical inventory');
    } finally {
      setIsLoading(false);
    }
  }, [query, selectedStatus, bookIdParam, page, showError]);

  useEffect(() => {
    bookApi.getBooks({ size: 100 }).then((res) => setBooksList(res.data.data.content)).catch(console.error);
  }, []);

  useEffect(() => {
    fetchCopies();
  }, [fetchCopies]);

  const openAddModal = () => {
    setCopyToEdit(null);
    setBookId(bookIdParam || (booksList.length > 0 ? booksList[0].id : ''));
    setAccessionNumber('');
    setShelfLocation('');
    setCondition('GOOD');
    setCopyStatus('AVAILABLE');
    setPrice('0');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (c: BookCopy) => {
    setCopyToEdit(c);
    setBookId(c.bookId);
    setAccessionNumber(c.accessionNumber);
    setShelfLocation(c.shelfLocation || '');
    setCondition(c.condition);
    setCopyStatus(c.status);
    setPrice(String(c.price || 0));
    setNotes(c.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmitCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookId) {
      showError('Please select a book');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        bookId: Number(bookId),
        accessionNumber: accessionNumber.trim(),
        shelfLocation: shelfLocation.trim(),
        condition,
        status: copyStatus,
        price: parseFloat(price) || 0,
        notes: notes.trim(),
      };

      if (!copyToEdit) {
        await copyApi.createCopy(payload);
        showSuccess('Physical book copy added to inventory!');
      } else {
        await copyApi.updateCopy(copyToEdit.id, payload);
        showSuccess('Physical copy updated successfully!');
      }

      setIsModalOpen(false);
      fetchCopies();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to save copy');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCopy = async () => {
    if (!copyToDelete) return;
    setIsDeleting(true);
    try {
      await copyApi.deleteCopy(copyToDelete.id);
      showSuccess(`Copy "${copyToDelete.accessionNumber}" removed from inventory`);
      setCopyToDelete(null);
      fetchCopies();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Cannot delete copy that is issued');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Physical Inventory Tracking</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track individual barcodes, accession numbers, stack shelf locations, and physical wear
          </p>
        </div>

        {(isAdmin || isLibrarian) && (
          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shadow-sm transition w-fit"
          >
            <Plus className="w-4 h-4" /> Add Physical Copy
          </button>
        )}
      </div>

      {/* Filter toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Accession barcode, title, or shelf location..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {bookIdParam && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-50 border border-teal-200 text-teal-800 rounded-xl text-xs font-medium">
              Filtered by Book #{bookIdParam}
              <button
                onClick={() => {
                  setBookIdParam(undefined);
                  setPage(0);
                }}
                className="hover:text-teal-950 ml-1"
              >
                ✕
              </button>
            </span>
          )}

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
          >
            <option value="">All Inventory Statuses</option>
            <option value="AVAILABLE">Available on Shelf</option>
            <option value="ISSUED">Issued to Member</option>
            <option value="RESERVED">Reserved</option>
            <option value="UNDER_MAINTENANCE">Under Maintenance</option>
            <option value="DAMAGED">Damaged</option>
            <option value="LOST">Lost</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <LoadingSpinner message="Scanning physical copy records..." />
        ) : copies.length === 0 ? (
          <EmptyState
            title="No physical copies found"
            description="No inventory matches the selected criteria."
            action={{ label: 'Add Copy', onClick: openAddModal }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-5">Accession / Barcode</th>
                  <th className="py-3 px-5">Book Title</th>
                  <th className="py-3 px-5">Shelf Location</th>
                  <th className="py-3 px-5">Condition</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Purchase Date</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {copies.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-800 text-sm">
                      {c.accessionNumber}
                    </td>

                    <td className="py-3.5 px-5 font-semibold text-slate-800">
                      {c.bookTitle}
                    </td>

                    <td className="py-3.5 px-5 font-medium text-slate-600">
                      {c.shelfLocation || 'Stack Central'}
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="font-semibold text-slate-700">{c.condition}</span>
                    </td>

                    <td className="py-3.5 px-5">
                      <StatusBadge status={c.status} />
                    </td>

                    <td className="py-3.5 px-5 text-slate-500">
                      {c.purchaseDate || 'N/A'}
                    </td>

                    <td className="py-3.5 px-5 text-right space-x-1">
                      {(isAdmin || isLibrarian) && (
                        <button
                          onClick={() => openEditModal(c)}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                          title="Edit Copy Details"
                        >
                          <Edit2 className="w-4 h-4 text-blue-600" />
                        </button>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => setCopyToDelete(c)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete Copy"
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
              <span className="font-semibold text-slate-800">{totalPages}</span> ({totalElements} total copies)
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

      {/* Add / Edit Copy Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">
                    {copyToEdit ? 'Edit Physical Copy' : 'Add Copy to Inventory'}
                  </h3>
                  <p className="text-xs text-slate-500">Register barcode and stack position</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCopy} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Book Title *
                </label>
                <select
                  required
                  disabled={!!copyToEdit}
                  value={bookId}
                  onChange={(e) => setBookId(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none bg-white disabled:bg-slate-100"
                >
                  <option value="">Select Book</option>
                  {booksList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.isbn})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Accession / Barcode Number
                </label>
                <input
                  type="text"
                  placeholder="Leave empty for auto-generated code"
                  value={accessionNumber}
                  onChange={(e) => setAccessionNumber(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Shelf Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Shelf CS-02"
                    value={shelfLocation}
                    onChange={(e) => setShelfLocation(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Condition
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as BookCondition)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none bg-white"
                  >
                    <option value="NEW">New</option>
                    <option value="GOOD">Good</option>
                    <option value="FAIR">Fair</option>
                    <option value="POOR">Poor</option>
                    <option value="DAMAGED">Damaged</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Inventory Status
                  </label>
                  <select
                    value={copyStatus}
                    onChange={(e) => setCopyStatus(e.target.value as CopyStatus)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none bg-white"
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="ISSUED">Issued</option>
                    <option value="RESERVED">Reserved</option>
                    <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                    <option value="DAMAGED">Damaged</option>
                    <option value="LOST">Lost</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Special reference copy, donor stamp..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  {isSubmitting ? 'Saving...' : copyToEdit ? 'Save Changes' : 'Create Copy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!copyToDelete}
        title="Delete Copy from Inventory"
        message={`Are you sure you want to remove copy "${copyToDelete?.accessionNumber}" (${copyToDelete?.bookTitle}) from library inventory?`}
        confirmLabel="Delete Copy"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteCopy}
        onCancel={() => setCopyToDelete(null)}
      />
    </div>
  );
};

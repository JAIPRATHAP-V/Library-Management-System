import React, { useState, useEffect } from 'react';
import { bookApi, categoryApi, authorApi, publisherApi } from '../../api/services';
import { Book, Category, Author, Publisher } from '../../types';
import { useToast } from '../../context/ToastContext';
import { X, BookPlus, Save } from 'lucide-react';

interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  bookToEdit?: Book | null;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  bookToEdit,
}) => {
  const { showSuccess, showError } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);

  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [publisherId, setPublisherId] = useState<number | ''>('');
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<number[]>([]);
  const [publicationYear, setPublicationYear] = useState<number>(new Date().getFullYear());
  const [language, setLanguage] = useState('English');
  const [edition, setEdition] = useState('1st Edition');
  const [shelfLocation, setShelfLocation] = useState('');
  const [price, setPrice] = useState<string>('0');
  const [initialCopies, setInitialCopies] = useState<number>(1);
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    categoryApi.getAll().then((res) => setCategories(res.data.data)).catch(console.error);
    authorApi.getAll().then((res) => setAuthors(res.data.data)).catch(console.error);
    publisherApi.getAll().then((res) => setPublishers(res.data.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (bookToEdit) {
      setIsbn(bookToEdit.isbn || '');
      setTitle(bookToEdit.title || '');
      setCategoryId(bookToEdit.categoryId || '');
      setPublisherId(bookToEdit.publisherId || '');
      setSelectedAuthorIds(bookToEdit.authors ? bookToEdit.authors.map((a) => a.id) : []);
      setPublicationYear(bookToEdit.publicationYear || new Date().getFullYear());
      setLanguage(bookToEdit.language || 'English');
      setEdition(bookToEdit.edition || '1st Edition');
      setShelfLocation(bookToEdit.shelfLocation || '');
      setPrice(bookToEdit.price ? String(bookToEdit.price) : '0');
      setDescription(bookToEdit.description || '');
      setCoverImage(bookToEdit.coverImage || '');
      setInitialCopies(0); // editing existing book doesn't auto-create copies
    } else {
      setIsbn('');
      setTitle('');
      setCategoryId('');
      setPublisherId('');
      setSelectedAuthorIds([]);
      setPublicationYear(new Date().getFullYear());
      setLanguage('English');
      setEdition('1st Edition');
      setShelfLocation('');
      setPrice('0');
      setInitialCopies(1);
      setDescription('');
      setCoverImage('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60');
    }
  }, [bookToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isbn.trim() || !title.trim()) {
      showError('ISBN and Title are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        isbn: isbn.trim(),
        title: title.trim(),
        categoryId: categoryId ? Number(categoryId) : null,
        publisherId: publisherId ? Number(publisherId) : null,
        authorIds: selectedAuthorIds,
        publicationYear,
        language,
        edition,
        shelfLocation,
        price: parseFloat(price) || 0,
        description,
        coverImage,
      };

      if (!bookToEdit) {
        payload.initialCopies = initialCopies;
        await bookApi.createBook(payload);
        showSuccess('New book added successfully with physical inventory copies!');
      } else {
        await bookApi.updateBook(bookToEdit.id, payload);
        showSuccess('Book details updated successfully!');
      }

      onSuccess();
      onClose();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to save book');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleAuthor = (id: number) => {
    setSelectedAuthorIds((prev) =>
      prev.includes(id) ? prev.filter((aId) => aId !== id) : [...prev, id]
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center">
              <BookPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">
                {bookToEdit ? 'Edit Book Details' : 'Add New Book to Catalog'}
              </h3>
              <p className="text-xs text-slate-500">
                {bookToEdit ? 'Update metadata for this catalog title' : 'Enter bibliographic details and generate copies'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                ISBN Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 978-0132350884"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Book Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Clean Code"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none bg-white"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Publisher
              </label>
              <select
                value={publisherId}
                onChange={(e) => setPublisherId(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none bg-white"
              >
                <option value="">Select Publisher</option>
                {publishers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Authors Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Authors
            </label>
            <div className="flex flex-wrap gap-2 p-3 border border-slate-200 rounded-xl max-h-32 overflow-y-auto bg-slate-50">
              {authors.map((a) => {
                const isSelected = selectedAuthorIds.includes(a.id);
                return (
                  <button
                    type="button"
                    key={a.id}
                    onClick={() => toggleAuthor(a.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                      isSelected
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {a.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Publication Year
              </label>
              <input
                type="number"
                value={publicationYear}
                onChange={(e) => setPublicationYear(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Language
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Edition
              </label>
              <input
                type="text"
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Default Shelf Location
              </label>
              <input
                type="text"
                placeholder="e.g. Shelf CS-04"
                value={shelfLocation}
                onChange={(e) => setShelfLocation(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
              />
            </div>

            {!bookToEdit && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Initial Physical Copies to Add
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={initialCopies}
                  onChange={(e) => setInitialCopies(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Cover Image URL
            </label>
            <input
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Book Description / Summary
            </label>
            <textarea
              rows={3}
              placeholder="Detailed synopsis or overview of this book..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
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
              disabled={isSubmitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Saving...' : bookToEdit ? 'Save Changes' : 'Create Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

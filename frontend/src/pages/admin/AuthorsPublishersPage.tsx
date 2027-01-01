import React, { useState, useEffect, useCallback } from 'react';
import { authorApi, publisherApi } from '../../api/services';
import { Author, Publisher } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
  Users,
  Building2,
  Plus,
  Search,
  Edit2,
  Trash2,
  Globe,
  Mail,
  Phone,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const AuthorsPublishersPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { showSuccess, showError } = useToast();

  const [activeTab, setActiveTab] = useState<'authors' | 'publishers'>('authors');

  // Authors State
  const [authors, setAuthors] = useState<Author[]>([]);
  const [authorsLoading, setAuthorsLoading] = useState(true);
  const [authorQuery, setAuthorQuery] = useState('');
  const [authorPage, setAuthorPage] = useState(0);
  const [authorTotalPages, setAuthorTotalPages] = useState(1);
  const [authorTotal, setAuthorTotal] = useState(0);

  // Publishers State
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [publishersLoading, setPublishersLoading] = useState(true);
  const [publisherQuery, setPublisherQuery] = useState('');
  const [publisherPage, setPublisherPage] = useState(0);
  const [publisherTotalPages, setPublisherTotalPages] = useState(1);
  const [publisherTotal, setPublisherTotal] = useState(0);

  // Author Modal
  const [isAuthorModalOpen, setIsAuthorModalOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [authorForm, setAuthorForm] = useState({ name: '', nationality: '', email: '', biography: '' });

  // Publisher Modal
  const [isPubModalOpen, setIsPubModalOpen] = useState(false);
  const [editingPub, setEditingPub] = useState<Publisher | null>(null);
  const [pubForm, setPubForm] = useState({ name: '', contactEmail: '', phone: '', website: '', address: '' });

  // Deletion Modal
  const [deletingType, setDeletingType] = useState<'author' | 'publisher' | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch Authors
  const fetchAuthors = useCallback(async () => {
    setAuthorsLoading(true);
    try {
      const res = await authorApi.search({
        query: authorQuery.trim() || undefined,
        page: authorPage,
        size: 10,
      });
      setAuthors(res.data.data.content);
      setAuthorTotalPages(res.data.data.totalPages);
      setAuthorTotal(res.data.data.totalElements);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load authors');
    } finally {
      setAuthorsLoading(false);
    }
  }, [authorQuery, authorPage, showError]);

  // Fetch Publishers
  const fetchPublishers = useCallback(async () => {
    setPublishersLoading(true);
    try {
      const res = await publisherApi.search({
        query: publisherQuery.trim() || undefined,
        page: publisherPage,
        size: 10,
      });
      setPublishers(res.data.data.content);
      setPublisherTotalPages(res.data.data.totalPages);
      setPublisherTotal(res.data.data.totalElements);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load publishers');
    } finally {
      setPublishersLoading(false);
    }
  }, [publisherQuery, publisherPage, showError]);

  useEffect(() => {
    if (activeTab === 'authors') {
      fetchAuthors();
    } else {
      fetchPublishers();
    }
  }, [activeTab, fetchAuthors, fetchPublishers]);

  // Author Handlers
  const handleOpenAddAuthor = () => {
    setEditingAuthor(null);
    setAuthorForm({ name: '', nationality: '', email: '', biography: '' });
    setIsAuthorModalOpen(true);
  };

  const handleOpenEditAuthor = (a: Author) => {
    setEditingAuthor(a);
    setAuthorForm({
      name: a.name,
      nationality: a.nationality || '',
      email: a.email || '',
      biography: a.biography || '',
    });
    setIsAuthorModalOpen(true);
  };

  const handleSaveAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorForm.name.trim()) return showError('Author name is required');
    try {
      if (editingAuthor) {
        await authorApi.update(editingAuthor.id, authorForm);
        showSuccess('Author updated');
      } else {
        await authorApi.create(authorForm);
        showSuccess('Author created');
      }
      setIsAuthorModalOpen(false);
      fetchAuthors();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to save author');
    }
  };

  // Publisher Handlers
  const handleOpenAddPub = () => {
    setEditingPub(null);
    setPubForm({ name: '', contactEmail: '', phone: '', website: '', address: '' });
    setIsPubModalOpen(true);
  };

  const handleOpenEditPub = (p: Publisher) => {
    setEditingPub(p);
    setPubForm({
      name: p.name,
      contactEmail: p.contactEmail || '',
      phone: p.phone || '',
      website: p.website || '',
      address: p.address || '',
    });
    setIsPubModalOpen(true);
  };

  const handleSavePub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubForm.name.trim()) return showError('Publisher name is required');
    try {
      if (editingPub) {
        await publisherApi.update(editingPub.id, pubForm);
        showSuccess('Publisher updated');
      } else {
        await publisherApi.create(pubForm);
        showSuccess('Publisher created');
      }
      setIsPubModalOpen(false);
      fetchPublishers();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to save publisher');
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!deletingId || !deletingType) return;
    try {
      if (deletingType === 'author') {
        await authorApi.delete(deletingId);
        showSuccess('Author deleted');
        fetchAuthors();
      } else {
        await publisherApi.delete(deletingId);
        showSuccess('Publisher deleted');
        fetchPublishers();
      }
      setDeletingId(null);
      setDeletingType(null);
    } catch (e: any) {
      showError(e.response?.data?.message || 'Cannot delete item with linked books');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Authors & Publishers</h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain author bibliographies and publisher distribution channels
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={activeTab === 'authors' ? handleOpenAddAuthor : handleOpenAddPub}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-sm shadow-md shadow-teal-600/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            {activeTab === 'authors' ? 'Add Author' : 'Add Publisher'}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-6 pt-3 rounded-t-2xl">
        <button
          onClick={() => setActiveTab('authors')}
          className={`flex items-center gap-2 pb-3 px-4 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === 'authors'
              ? 'border-teal-600 text-teal-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Authors ({authorTotal})
        </button>
        <button
          onClick={() => setActiveTab('publishers')}
          className={`flex items-center gap-2 pb-3 px-4 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === 'publishers'
              ? 'border-teal-600 text-teal-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Publishers ({publisherTotal})
        </button>
      </div>

      {/* Authors Tab Content */}
      {activeTab === 'authors' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search authors by name, nationality or bio..."
                value={authorQuery}
                onChange={(e) => {
                  setAuthorQuery(e.target.value);
                  setAuthorPage(0);
                }}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {authorsLoading ? (
              <div className="py-20">
                <LoadingSpinner message="Loading authors..." />
              </div>
            ) : authors.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No authors found"
                description="Add writers, scholars, and editors who authored books in your collection."
                actionLabel={isAdmin ? 'Add Author' : undefined}
                onAction={isAdmin ? handleOpenAddAuthor : undefined}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-6">Author Name</th>
                      <th className="py-3 px-6">Nationality</th>
                      <th className="py-3 px-6">Biography</th>
                      <th className="py-3 px-6">Contact</th>
                      <th className="py-3 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {authors.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-slate-800">
                          {a.name}
                        </td>
                        <td className="py-3.5 px-6 text-slate-600 text-xs">
                          {a.nationality ? (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full font-medium">
                              {a.nationality}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-slate-500 text-xs max-w-sm truncate">
                          {a.biography || <span className="italic text-slate-400">No biography</span>}
                        </td>
                        <td className="py-3.5 px-6 text-slate-500 text-xs">
                          {a.email ? (
                            <span className="flex items-center gap-1 text-slate-600">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {a.email}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {isAdmin ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleOpenEditAuthor(a)}
                                className="p-1.5 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setDeletingType('author');
                                  setDeletingId(a.id);
                                }}
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">View Only</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {authorTotalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Page <span className="font-semibold">{authorPage + 1}</span> of{' '}
                  <span className="font-semibold">{authorTotalPages}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={authorPage === 0}
                    onClick={() => setAuthorPage((p) => Math.max(0, p - 1))}
                    className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={authorPage >= authorTotalPages - 1}
                    onClick={() => setAuthorPage((p) => p + 1)}
                    className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Publishers Tab Content */}
      {activeTab === 'publishers' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search publishers by name, email or website..."
                value={publisherQuery}
                onChange={(e) => {
                  setPublisherQuery(e.target.value);
                  setPublisherPage(0);
                }}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {publishersLoading ? (
              <div className="py-20">
                <LoadingSpinner message="Loading publishers..." />
              </div>
            ) : publishers.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="No publishers found"
                description="Add publishing houses, presses, and media companies."
                actionLabel={isAdmin ? 'Add Publisher' : undefined}
                onAction={isAdmin ? handleOpenAddPub : undefined}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-6">Publisher</th>
                      <th className="py-3 px-6">Website</th>
                      <th className="py-3 px-6">Contact Info</th>
                      <th className="py-3 px-6">Address</th>
                      <th className="py-3 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {publishers.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3.5 px-6 font-semibold text-slate-800">
                          {p.name}
                        </td>
                        <td className="py-3.5 px-6 text-xs text-teal-600">
                          {p.website ? (
                            <a
                              href={p.website.startsWith('http') ? p.website : `https://${p.website}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 hover:underline"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              {p.website}
                            </a>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-6 text-xs text-slate-600">
                          <div className="space-y-0.5">
                            {p.contactEmail && (
                              <div className="flex items-center gap-1">
                                <Mail className="w-3 h-3 text-slate-400" />
                                {p.contactEmail}
                              </div>
                            )}
                            {p.phone && (
                              <div className="flex items-center gap-1">
                                <Phone className="w-3 h-3 text-slate-400" />
                                {p.phone}
                              </div>
                            )}
                            {!p.contactEmail && !p.phone && <span className="text-slate-400">—</span>}
                          </div>
                        </td>
                        <td className="py-3.5 px-6 text-slate-500 text-xs max-w-xs truncate">
                          {p.address || <span className="italic text-slate-400">No address recorded</span>}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {isAdmin ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleOpenEditPub(p)}
                                className="p-1.5 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setDeletingType('publisher');
                                  setDeletingId(p.id);
                                }}
                                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">View Only</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {publisherTotalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Page <span className="font-semibold">{publisherPage + 1}</span> of{' '}
                  <span className="font-semibold">{publisherTotalPages}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={publisherPage === 0}
                    onClick={() => setPublisherPage((p) => Math.max(0, p - 1))}
                    className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    disabled={publisherPage >= publisherTotalPages - 1}
                    onClick={() => setPublisherPage((p) => p + 1)}
                    className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Author Modal */}
      {isAuthorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800">
                {editingAuthor ? 'Edit Author' : 'Add New Author'}
              </h3>
              <button onClick={() => setIsAuthorModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAuthor} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Author Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Robert C. Martin"
                  value={authorForm.name}
                  onChange={(e) => setAuthorForm({ ...authorForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nationality</label>
                <input
                  type="text"
                  placeholder="e.g. American, British, Indian"
                  value={authorForm.nationality}
                  onChange={(e) => setAuthorForm({ ...authorForm, nationality: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  placeholder="author@example.com"
                  value={authorForm.email}
                  onChange={(e) => setAuthorForm({ ...authorForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Biography</label>
                <textarea
                  rows={3}
                  placeholder="Short professional bio..."
                  value={authorForm.biography}
                  onChange={(e) => setAuthorForm({ ...authorForm, biography: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAuthorModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-teal-600/20"
                >
                  {editingAuthor ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Publisher Modal */}
      {isPubModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800">
                {editingPub ? 'Edit Publisher' : 'Add New Publisher'}
              </h3>
              <button onClick={() => setIsPubModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePub} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Publisher Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. O'Reilly Media"
                  value={pubForm.name}
                  onChange={(e) => setPubForm({ ...pubForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Website</label>
                <input
                  type="text"
                  placeholder="https://www.oreilly.com"
                  value={pubForm.website}
                  onChange={(e) => setPubForm({ ...pubForm, website: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    placeholder="info@publisher.com"
                    value={pubForm.contactEmail}
                    onChange={(e) => setPubForm({ ...pubForm, contactEmail: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="+1 800-998-9938"
                    value={pubForm.phone}
                    onChange={(e) => setPubForm({ ...pubForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                <textarea
                  rows={2}
                  placeholder="Headquarters address..."
                  value={pubForm.address}
                  onChange={(e) => setPubForm({ ...pubForm, address: e.target.value })}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsPubModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-teal-600/20"
                >
                  {editingPub ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deletingId !== null}
        title={`Delete ${deletingType === 'author' ? 'Author' : 'Publisher'}`}
        message={`Are you sure you want to delete this ${
          deletingType === 'author' ? 'author' : 'publisher'
        }? If any books are linked, deletion will be blocked.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeletingId(null);
          setDeletingType(null);
        }}
      />
    </div>
  );
};

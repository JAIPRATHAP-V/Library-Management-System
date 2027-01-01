import React, { useState, useEffect, useCallback } from 'react';
import { reservationApi } from '../../api/services';
import { Reservation, ReservationStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
  CalendarCheck,
  Search,
  Check,
  PackageCheck,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const ReservationsPage: React.FC = () => {
  const { isAdmin, isLibrarian } = useAuth();
  const isStaff = isAdmin || isLibrarian;
  const { showSuccess, showError } = useToast();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [query, setQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const fetchReservations = useCallback(async () => {
    setIsLoading(true);
    try {
      if (isStaff) {
        const res = await reservationApi.searchReservations({
          query: query.trim() || undefined,
          status: selectedStatus || undefined,
          page,
          size: 10,
        });
        setReservations(res.data.data.content);
        setTotalPages(res.data.data.totalPages);
        setTotalElements(res.data.data.totalElements);
      } else {
        const res = await reservationApi.getMyReservations();
        const data = res.data.data || [];
        setReservations(data);
        setTotalPages(1);
        setTotalElements(data.length);
      }
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to load reservations');
    } finally {
      setIsLoading(false);
    }
  }, [isStaff, query, selectedStatus, page, showError]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const handleUpdateStatus = async (id: number, status: ReservationStatus) => {
    try {
      await reservationApi.updateStatus(id, status);
      showSuccess(`Reservation updated to ${status}!`);
      fetchReservations();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to update reservation status');
    }
  };

  const handleCancelMyReservation = async (id: number) => {
    try {
      await reservationApi.cancelReservation(id);
      showSuccess('Reservation cancelled successfully');
      fetchReservations();
    } catch (e: any) {
      showError(e.response?.data?.message || 'Failed to cancel reservation');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            {isStaff ? 'Book Holds & Reservations Queue' : 'My Reserved Books & Holds'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isStaff
              ? `Total ${totalElements} reservation requests in the queue`
              : `You have ${totalElements} active book hold requests`}
          </p>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by reservation #, book title, or patron..."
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
            <option value="">All Reservation Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved (In Queue)</option>
            <option value="READY_FOR_PICKUP">Ready for Pickup</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {isLoading ? (
          <LoadingSpinner message="Checking reservation queue..." />
        ) : reservations.length === 0 ? (
          <EmptyState
            title="No reservations found"
            description="The reservation queue is currently empty."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-5">Reservation #</th>
                  <th className="py-3 px-5">Book Title</th>
                  <th className="py-3 px-5">Member</th>
                  <th className="py-3 px-5">Reserved Date</th>
                  <th className="py-3 px-5">Queue #</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reservations.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-800 text-sm">
                      {res.reservationNumber}
                    </td>

                    <td className="py-3.5 px-5 font-semibold text-slate-800">
                      {res.bookTitle}
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="font-semibold text-slate-800">{res.memberName}</span>
                      <span className="text-slate-400 block text-[11px] font-mono">{res.memberCode}</span>
                    </td>

                    <td className="py-3.5 px-5 text-slate-500">
                      {new Date(res.reservationDate).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-5 font-bold text-teal-700">
                      #{res.queuePosition}
                    </td>

                    <td className="py-3.5 px-5">
                      <StatusBadge status={res.status} />
                    </td>

                    <td className="py-3.5 px-5 text-right space-x-1.5">
                      {isStaff ? (
                        <>
                          {res.status === 'PENDING' && (
                            <button
                              onClick={() => handleUpdateStatus(res.id, 'APPROVED')}
                              className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                          )}

                          {res.status === 'APPROVED' && (
                            <button
                              onClick={() => handleUpdateStatus(res.id, 'READY_FOR_PICKUP')}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                            >
                              <PackageCheck className="w-3.5 h-3.5" /> Ready for Pickup
                            </button>
                          )}

                          {res.status === 'READY_FOR_PICKUP' && (
                            <button
                              onClick={() => handleUpdateStatus(res.id, 'COMPLETED')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition inline-flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Complete Loan
                            </button>
                          )}

                          {res.status !== 'COMPLETED' && res.status !== 'CANCELLED' && (
                            <button
                              onClick={() => handleUpdateStatus(res.id, 'CANCELLED')}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 rounded-lg text-xs font-medium transition"
                            >
                              Cancel
                            </button>
                          )}
                        </>
                      ) : (
                        res.status === 'PENDING' || res.status === 'APPROVED' ? (
                          <button
                            onClick={() => handleCancelMyReservation(res.id)}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-medium transition"
                          >
                            Cancel Hold
                          </button>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )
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
              <span className="font-semibold text-slate-800">{totalPages}</span> ({totalElements} reservations)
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
    </div>
  );
};

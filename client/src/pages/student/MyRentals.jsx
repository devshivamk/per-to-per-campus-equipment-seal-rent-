import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Package, AlertCircle, RefreshCw, XCircle } from 'lucide-react';
import { getMyRentals, cancelRental } from '../../api/rentals';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function MyRentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState(null);
  const [cancelModal, setCancelModal] = useState({ open: false, id: null });
  const [cancelReason, setCancelReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRentals = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 8 };
    if (statusFilter) params.status = statusFilter;

    getMyRentals(params)
      .then(({ data }) => {
        setRentals(data.bookings || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load rentals'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRentals(1);
  }, [statusFilter]);

  const handleCancel = async () => {
    if (!cancelModal.id) return;
    setSubmitting(true);
    try {
      await cancelRental(cancelModal.id, cancelReason);
      toast.success('Rental booking cancelled');
      setCancelModal({ open: false, id: null });
      setCancelReason('');
      fetchRentals(pagination?.page || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setSubmitting(false);
    }
  };

  const statuses = ['', 'PENDING', 'APPROVED', 'ACTIVE', 'RETURNED', 'CANCELLED', 'OVERDUE'];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Rental Bookings</h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage equipment you are renting from peers</p>
        </div>
        <Link to="/browse?listingType=RENT" className="btn-primary self-start text-sm">
          Browse Equipment
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 border-b border-gray-100">
        {statuses.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              statusFilter === st
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {st === '' ? 'All Statuses' : st.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : rentals.length === 0 ? (
        <EmptyState
          title="No rental bookings found"
          description={statusFilter ? `No bookings with status "${statusFilter}"` : "You haven't rented any equipment yet."}
          action={
            <Link to="/browse?listingType=RENT" className="btn-secondary">
              Find Equipment to Rent
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {rentals.map((r) => (
            <div key={r._id} className="card p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={getImageUrl(r.product?.images)}
                  alt={r.product?.title || 'Product'}
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-gray-100"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Link to={`/products/${r.product?._id}`} className="font-semibold text-gray-900 text-base hover:text-primary-600 truncate">
                      {r.product?.title || 'Unknown Equipment'}
                    </Link>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(r.startDate)} — {formatDate(r.endDate)} ({r.durationDays} days)
                    </span>
                    <span>Qty: {r.quantity || 1}</span>
                    <span>Owner: {r.owner?.name || 'Fellow Student'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end md:self-center">
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">{formatCurrency(r.totalAmount)}</div>
                  <div className="text-xs text-gray-500">
                    Dep: {formatCurrency(r.depositAmount)} | Rent: {formatCurrency(r.rentalAmount)}
                  </div>
                  {r.lateFee > 0 && (
                    <div className="text-xs text-red-500 font-medium">Late fee: +{formatCurrency(r.lateFee)}</div>
                  )}
                </div>

                {['PENDING', 'APPROVED'].includes(r.status) && (
                  <button
                    onClick={() => setCancelModal({ open: true, id: r._id })}
                    className="btn-ghost text-red-600 hover:bg-red-50 text-xs px-2.5 py-1.5"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}

          <Pagination meta={pagination} onPageChange={(p) => fetchRentals(p)} />
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmationModal
        isOpen={cancelModal.open}
        onClose={() => setCancelModal({ open: false, id: null })}
        onConfirm={handleCancel}
        title="Cancel Rental Booking"
        message="Are you sure you want to cancel this booking request? The owner will be notified."
        confirmText="Cancel Booking"
        danger
        loading={submitting}
      />
    </div>
  );
}

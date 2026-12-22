import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle, XCircle, ArrowUpRight, ArrowDownLeft, Phone, Mail } from 'lucide-react';
import { getOwnerRentals, approveRental, rejectRental, pickupRental, returnRental } from '../../api/rentals';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function OwnerRentalManagement() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState(null);

  const [modalAction, setModalAction] = useState({ type: null, id: null, title: '', message: '' });
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRentals = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (statusFilter) params.status = statusFilter;

    getOwnerRentals(params)
      .then(({ data }) => {
        setRentals(data.bookings || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load rental requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRentals(1);
  }, [statusFilter]);

  const handleActionConfirm = async () => {
    const { type, id } = modalAction;
    if (!id || !type) return;

    setActionLoading(true);
    try {
      if (type === 'approve') {
        await approveRental(id);
        toast.success('Rental request approved!');
      } else if (type === 'reject') {
        await rejectRental(id, rejectReason || 'Unavailable on requested dates');
        toast.success('Rental request rejected');
      } else if (type === 'pickup') {
        await pickupRental(id);
        toast.success('Equipment marked as handed over (Active Rental)');
      } else if (type === 'return') {
        await returnRental(id);
        toast.success('Equipment marked as returned. Deposit reconciled.');
      }
      setModalAction({ type: null, id: null, title: '', message: '' });
      setRejectReason('');
      fetchRentals(pagination?.page || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const statuses = ['', 'PENDING', 'APPROVED', 'ACTIVE', 'RETURNED', 'OVERDUE', 'CANCELLED'];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Equipment Rental Management</h1>
        <p className="text-gray-500 text-sm mt-1">Review student requests, authorize pickups, and log returns for your listings</p>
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
            {st === '' ? 'All Requests' : st.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : rentals.length === 0 ? (
        <EmptyState
          title="No rental requests found"
          description={statusFilter ? `No requests matching "${statusFilter}"` : "You don't have any incoming rental requests right now."}
        />
      ) : (
        <div className="space-y-4">
          {rentals.map((r) => (
            <div key={r._id} className="card p-5">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-50">
                <div className="flex items-center gap-3">
                  <img
                    src={getImageUrl(r.product?.images)}
                    alt={r.product?.title || 'Equipment'}
                    className="w-14 h-14 rounded-lg object-cover bg-gray-100"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900 text-base">{r.product?.title || 'Product'}</h3>
                    <p className="text-xs text-gray-500">
                      Duration: {formatDate(r.startDate)} — {formatDate(r.endDate)} ({r.durationDays} days) · Qty: {r.quantity || 1}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={r.status} />
                  <span className="font-bold text-gray-900 text-base">{formatCurrency(r.totalAmount)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 text-xs text-gray-600">
                <div className="space-y-1">
                  <div className="font-medium text-gray-900">Renter: {r.renter?.name} ({r.renter?.college || 'Campus'})</div>
                  <div className="flex items-center gap-3 text-gray-500">
                    {r.renter?.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {r.renter.email}</span>}
                    {r.renter?.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {r.renter.phone}</span>}
                  </div>
                </div>

                {/* Workflow Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {r.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => setModalAction({
                          type: 'approve',
                          id: r._id,
                          title: 'Approve Rental Request',
                          message: `Approve rental for ${r.renter?.name}? You will coordinate equipment handover.`
                        })}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => setModalAction({
                          type: 'reject',
                          id: r._id,
                          title: 'Reject Request',
                          message: `Decline rental for ${r.renter?.name}?`
                        })}
                        className="btn-ghost text-red-600 hover:bg-red-50 text-xs py-1.5 px-3"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}

                  {r.status === 'APPROVED' && (
                    <button
                      onClick={() => setModalAction({
                        type: 'pickup',
                        id: r._id,
                        title: 'Confirm Equipment Handover',
                        message: 'Mark equipment as handed over to the student? This starts the active rental period.'
                      })}
                      className="btn-primary text-xs py-1.5 px-3 bg-blue-600 hover:bg-blue-700"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" /> Confirm Pickup
                    </button>
                  )}

                  {['ACTIVE', 'OVERDUE'].includes(r.status) && (
                    <button
                      onClick={() => setModalAction({
                        type: 'return',
                        id: r._id,
                        title: 'Confirm Equipment Return',
                        message: 'Confirm that the equipment has been returned in good condition? Any applicable late fees will be tallied.'
                      })}
                      className="btn-primary text-xs py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <ArrowDownLeft className="h-3.5 w-3.5" /> Log Return
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          <Pagination meta={pagination} onPageChange={(p) => fetchRentals(p)} />
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!modalAction.type}
        onClose={() => setModalAction({ type: null, id: null, title: '', message: '' })}
        onConfirm={handleActionConfirm}
        title={modalAction.title}
        message={modalAction.message}
        confirmText="Confirm"
        danger={modalAction.type === 'reject'}
        loading={actionLoading}
      />
    </div>
  );
}

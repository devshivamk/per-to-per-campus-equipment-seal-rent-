import { useState, useEffect } from 'react';
import { Check, X, AlertTriangle, Eye, ShieldCheck, Tag } from 'lucide-react';
import { getAdminProducts, moderateProduct } from '../../api/admin';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function ProductModeration() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [pagination, setPagination] = useState(null);

  const [modal, setModal] = useState({ open: false, id: null, status: null, title: '', message: '' });
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (statusFilter) params.moderationStatus = statusFilter;

    getAdminProducts(params)
      .then(({ data }) => {
        setProducts(data.products || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load listings for moderation'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts(1);
  }, [statusFilter]);

  const handleModerate = async () => {
    if (!modal.id || !modal.status) return;
    setSubmitting(true);
    try {
      await moderateProduct(modal.id, { moderationStatus: modal.status, reason });
      toast.success(`Listing marked as ${modal.status}`);
      setModal({ open: false, id: null, status: null, title: '', message: '' });
      setReason('');
      fetchProducts(pagination?.page || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Moderation action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const statuses = ['pending', 'approved', 'rejected', 'flagged', ''];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Equipment Listing Moderation</h1>
        <p className="text-gray-500 text-sm mt-1">Review student listings for campus policy compliance, safety, and validity</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 border-b border-gray-100">
        {statuses.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap capitalize transition-colors ${
              statusFilter === st
                ? 'bg-primary-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {st === '' ? 'All Listings' : st}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : products.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">
          No listings currently under "{statusFilter || 'all'}" status.
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((p) => (
            <div key={p._id} className="card p-5">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-50">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={getImageUrl(p.images)}
                    alt={p.title}
                    className="w-16 h-16 rounded-xl object-cover bg-gray-100 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-gray-900 text-base truncate">{p.title}</h3>
                      <StatusBadge status={p.moderationStatus} size="xs" />
                      <StatusBadge status={p.listingType} size="xs" />
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-1">{p.description}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                      <span>Campus: {p.campus}</span>
                      <span>Owner: {p.owner?.name} ({p.owner?.email})</span>
                      <span>Created: {formatDate(p.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  {p.moderationStatus !== 'approved' && (
                    <button
                      onClick={() => setModal({
                        open: true,
                        id: p._id,
                        status: 'approved',
                        title: 'Approve Listing',
                        message: `Approve "${p.title}" to make it discoverable in the campus marketplace?`
                      })}
                      className="btn-primary text-xs py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}

                  {p.moderationStatus !== 'rejected' && (
                    <button
                      onClick={() => setModal({
                        open: true,
                        id: p._id,
                        status: 'rejected',
                        title: 'Reject Listing',
                        message: `Reject "${p.title}"? Please provide a reason to notify the student owner.`
                      })}
                      className="btn-ghost text-red-600 hover:bg-red-50 text-xs py-1.5 px-3"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}

                  {p.moderationStatus !== 'flagged' && (
                    <button
                      onClick={() => setModal({
                        open: true,
                        id: p._id,
                        status: 'flagged',
                        title: 'Flag Listing',
                        message: `Flag "${p.title}" for suspicious description or prohibited campus materials?`
                      })}
                      className="btn-ghost text-amber-600 hover:bg-amber-50 text-xs py-1.5 px-3"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" /> Flag
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          <Pagination meta={pagination} onPageChange={(p) => fetchProducts(p)} />
        </div>
      )}

      {/* Moderation Action Modal */}
      <ConfirmationModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, id: null, status: null, title: '', message: '' })}
        onConfirm={handleModerate}
        title={modal.title}
        message={modal.message}
        confirmText={modal.status === 'approved' ? 'Approve' : modal.status === 'rejected' ? 'Reject' : 'Flag'}
        danger={modal.status === 'rejected'}
        loading={submitting}
      />
    </div>
  );
}

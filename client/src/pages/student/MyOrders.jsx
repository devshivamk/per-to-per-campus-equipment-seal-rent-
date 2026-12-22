import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, CheckCircle, Package, Truck, Phone, Mail } from 'lucide-react';
import { getMyOrders, getSellerOrders, updateOrderStatus, confirmHandover } from '../../api/orders';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { formatCurrency, formatDate, getImageUrl } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function MyOrders() {
  const [activeTab, setActiveTab] = useState('purchases'); // 'purchases' or 'sales'
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [actionModal, setActionModal] = useState({ open: false, id: null, type: null, title: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = (page = 1) => {
    setLoading(true);
    const req = activeTab === 'purchases' ? getMyOrders({ page, limit: 10 }) : getSellerOrders({ page, limit: 10 });

    req
      .then(({ data }) => {
        setOrders(data.orders || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders(1);
  }, [activeTab]);

  const handleAction = async () => {
    const { id, type } = actionModal;
    if (!id || !type) return;

    setSubmitting(true);
    try {
      if (type === 'handover') {
        await confirmHandover(id);
        toast.success('Equipment receipt confirmed! Order completed.');
      } else {
        await updateOrderStatus(id, type);
        toast.success(`Order status updated to ${type}`);
      }
      setActionModal({ open: false, id: null, type: null, title: '', message: '' });
      fetchOrders(pagination?.page || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders & Purchases</h1>
          <p className="text-gray-500 text-sm mt-1">Manage items you bought or equipment you sold</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab('purchases')}
          className={`pb-3 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === 'purchases'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          My Purchases
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`pb-3 font-semibold text-sm border-b-2 transition-colors ${
            activeTab === 'sales'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          My Sales
        </button>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : orders.length === 0 ? (
        <EmptyState
          title={activeTab === 'purchases' ? 'No purchases yet' : 'No sales yet'}
          description={
            activeTab === 'purchases'
              ? 'Explore our marketplace to buy student equipment.'
              : 'List your equipment for sale to start receiving orders.'
          }
          action={
            <Link to={activeTab === 'purchases' ? '/browse?listingType=SALE' : '/listings/add'} className="btn-primary">
              {activeTab === 'purchases' ? 'Browse Sale Listings' : 'List Item for Sale'}
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="card p-5">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-50">
                <div className="flex items-center gap-3">
                  <img
                    src={getImageUrl(o.product?.images)}
                    alt={o.product?.title || 'Equipment'}
                    className="w-14 h-14 rounded-lg object-cover bg-gray-100"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900 text-base">{o.product?.title || 'Product'}</h3>
                    <p className="text-xs text-gray-500">
                      Ordered on {formatDate(o.createdAt)} · Qty: {o.quantity}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={o.status} />
                  <span className="font-bold text-gray-900 text-base">{formatCurrency(o.totalAmount)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 text-xs text-gray-600">
                <div className="space-y-1">
                  {activeTab === 'purchases' ? (
                    <>
                      <div>Seller: <span className="font-medium text-gray-900">{o.seller?.name || 'Fellow Student'}</span> ({o.seller?.college || 'Campus'})</div>
                      <div className="flex items-center gap-3 text-gray-500">
                        {o.seller?.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {o.seller.email}</span>}
                        {o.seller?.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {o.seller.phone}</span>}
                      </div>
                    </>
                  ) : (
                    <>
                      <div>Buyer: <span className="font-medium text-gray-900">{o.buyer?.name || 'Fellow Student'}</span> ({o.buyer?.college || 'Campus'})</div>
                      <div className="flex items-center gap-3 text-gray-500">
                        {o.buyer?.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {o.buyer.email}</span>}
                        {o.buyer?.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {o.buyer.phone}</span>}
                      </div>
                    </>
                  )}
                </div>

                {/* Status action buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {activeTab === 'purchases' && o.status === 'READY_FOR_PICKUP' && (
                    <button
                      onClick={() => setActionModal({
                        open: true,
                        id: o._id,
                        type: 'handover',
                        title: 'Confirm Handover & Receipt',
                        message: 'Confirm that you have received this equipment from the seller? This will complete the transaction.'
                      })}
                      className="btn-primary text-xs py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Confirm Receipt
                    </button>
                  )}

                  {activeTab === 'sales' && o.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => setActionModal({
                          open: true,
                          id: o._id,
                          type: 'ACCEPTED',
                          title: 'Accept Order',
                          message: 'Accept this order and reserve the inventory item?'
                        })}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        Accept Order
                      </button>
                      <button
                        onClick={() => setActionModal({
                          open: true,
                          id: o._id,
                          type: 'CANCELLED',
                          title: 'Decline Order',
                          message: 'Cancel and decline this purchase order?'
                        })}
                        className="btn-ghost text-red-600 hover:bg-red-50 text-xs py-1.5 px-3"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {activeTab === 'sales' && o.status === 'ACCEPTED' && (
                    <button
                      onClick={() => setActionModal({
                        open: true,
                        id: o._id,
                        type: 'READY_FOR_PICKUP',
                        title: 'Mark Ready for Pickup',
                        message: 'Notify the student that the equipment is ready for campus handover?'
                      })}
                      className="btn-primary text-xs py-1.5 px-3 bg-teal-600 hover:bg-teal-700"
                    >
                      <Truck className="h-3.5 w-3.5" /> Ready for Pickup
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          <Pagination meta={pagination} onPageChange={(p) => fetchOrders(p)} />
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={actionModal.open}
        onClose={() => setActionModal({ open: false, id: null, type: null, title: '', message: '' })}
        onConfirm={handleAction}
        title={actionModal.title}
        message={actionModal.message}
        confirmText="Confirm"
        danger={actionModal.type === 'CANCELLED'}
        loading={submitting}
      />
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Calendar, ShoppingCart, Search, FileText } from 'lucide-react';
import { getAdminBookings, getAdminOrders } from '../../api/admin';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { formatCurrency, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function BookingOrderManagement() {
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' or 'orders'
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState(null);

  const fetchItems = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (statusFilter) params.status = statusFilter;

    const req = activeTab === 'bookings' ? getAdminBookings(params) : getAdminOrders(params);

    req
      .then(({ data }) => {
        setItems(activeTab === 'bookings' ? data.bookings || [] : data.orders || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load transaction data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems(1);
  }, [activeTab, statusFilter]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bookings & Order Transactions</h1>
        <p className="text-gray-500 text-sm mt-1">Audit campus rentals and purchase fulfillments</p>
      </div>

      <div className="flex gap-4 border-b border-gray-200 mb-6">
        <button
          onClick={() => { setActiveTab('bookings'); setStatusFilter(''); }}
          className={`pb-3 font-semibold text-sm border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'bookings'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Calendar className="h-4 w-4" /> Rental Bookings
        </button>
        <button
          onClick={() => { setActiveTab('orders'); setStatusFilter(''); }}
          className={`pb-3 font-semibold text-sm border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'orders'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <ShoppingCart className="h-4 w-4" /> Equipment Orders
        </button>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : items.length === 0 ? (
        <div className="card p-12 text-center text-gray-500">
          No {activeTab} matching the current filters.
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-3 px-4">Equipment</th>
                <th className="py-3 px-4">{activeTab === 'bookings' ? 'Renter' : 'Buyer'}</th>
                <th className="py-3 px-4">{activeTab === 'bookings' ? 'Owner' : 'Seller'}</th>
                <th className="py-3 px-4">{activeTab === 'bookings' ? 'Rental Period' : 'Order Date'}</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50/50">
                  <td className="py-3 px-4 font-medium text-gray-900 max-w-[200px] truncate">
                    {item.product?.title || 'Item'}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    <p className="font-medium text-gray-800">
                      {activeTab === 'bookings' ? item.renter?.name : item.buyer?.name || '—'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {activeTab === 'bookings' ? item.renter?.email : item.buyer?.email}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    <p className="font-medium text-gray-800">
                      {activeTab === 'bookings' ? item.owner?.name : item.seller?.name || '—'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {activeTab === 'bookings' ? item.owner?.email : item.seller?.email}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500">
                    {activeTab === 'bookings' ? (
                      <span>{formatDate(item.startDate)} - {formatDate(item.endDate)}</span>
                    ) : (
                      <span>{formatDate(item.createdAt)}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-bold text-gray-900">
                    {formatCurrency(item.totalAmount)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={item.status} size="xs" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-gray-100">
            <Pagination meta={pagination} onPageChange={(p) => fetchItems(p)} />
          </div>
        </div>
      )}
    </div>
  );
}

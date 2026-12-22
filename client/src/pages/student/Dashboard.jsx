import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ShoppingCart, Package, Plus, Clock, Bell, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMyRentals } from '../../api/rentals';
import { getMyOrders } from '../../api/orders';
import { getMyProducts } from '../../api/products';
import { getNotifications } from '../../api/notifications';
import StatsCard from '../../components/dashboard/StatsCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatCurrency } from '../../utils/formatters';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rentals, setRentals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [listings, setListings] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    Promise.all([
      getMyRentals({ limit: 5 }).catch(() => ({ data: { bookings: [] } })),
      getMyOrders({ limit: 5 }).catch(() => ({ data: { orders: [] } })),
      getMyProducts().catch(() => ({ data: { products: [] } })),
      getNotifications({ limit: 5, unreadOnly: 'true' }).catch(() => ({ data: { notifications: [] } })),
    ]).then(([r, o, p, n]) => {
      setRentals(r.data.bookings || []);
      setOrders(o.data.orders || []);
      setListings(p.data.products || []);
      setNotifications(n.data.notifications || []);
    }).finally(() => setLoading(false));
  }, []);

  const activeRentals = rentals.filter(r => ['APPROVED', 'ACTIVE'].includes(r.status)).length;
  const pendingRentals = rentals.filter(r => r.status === 'PENDING').length;
  const activeOrders = orders.filter(o => ['PENDING', 'ACCEPTED', 'READY_FOR_PICKUP'].includes(o.status)).length;

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your CampusGear account.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Active Rentals" value={activeRentals} icon={CalendarCheck} color="blue" />
        <StatsCard title="Pending Requests" value={pendingRentals} icon={Clock} color="yellow" />
        <StatsCard title="Active Orders" value={activeOrders} icon={ShoppingCart} color="green" />
        <StatsCard title="My Listings" value={listings.length} icon={Package} color="primary" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <Link to="/browse" className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3">
          <div className="bg-primary-50 p-2 rounded-lg"><Package className="h-5 w-5 text-primary-600" /></div>
          <span className="text-sm font-medium text-gray-700">Browse Equipment</span>
        </Link>
        <Link to="/listings/add" className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3">
          <div className="bg-accent-50 p-2 rounded-lg"><Plus className="h-5 w-5 text-accent-600" /></div>
          <span className="text-sm font-medium text-gray-700">Add Listing</span>
        </Link>
        <Link to="/my-rentals" className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3">
          <div className="bg-blue-50 p-2 rounded-lg"><CalendarCheck className="h-5 w-5 text-blue-600" /></div>
          <span className="text-sm font-medium text-gray-700">My Rentals</span>
        </Link>
        <Link to="/my-orders" className="card p-4 hover:shadow-md transition-shadow flex items-center gap-3">
          <div className="bg-green-50 p-2 rounded-lg"><ShoppingCart className="h-5 w-5 text-green-600" /></div>
          <span className="text-sm font-medium text-gray-700">My Orders</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Rentals */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-semibold text-gray-900">Recent Rentals</h2>
            <Link to="/my-rentals" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y">
            {rentals.length === 0 ? (
              <p className="text-center text-gray-500 text-sm py-8">No rental bookings yet</p>
            ) : rentals.slice(0, 4).map(r => (
              <div key={r._id} className="px-5 py-3 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{r.product?.title || 'Product'}</p>
                  <p className="text-xs text-gray-500">{formatDate(r.startDate)} → {formatDate(r.endDate)}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="flex items-center justify-between p-5 border-b">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
            <Link to="/my-orders" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y">
            {orders.length === 0 ? (
              <p className="text-center text-gray-500 text-sm py-8">No orders yet</p>
            ) : orders.slice(0, 4).map(o => (
              <div key={o._id} className="px-5 py-3 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{o.product?.title || 'Product'}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(o.totalAmount)} · Qty {o.quantity}</p>
                </div>
                <StatusBadge status={o.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary-600" /> Unread Notifications
              </h2>
              <Link to="/notifications" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="divide-y">
              {notifications.map(n => (
                <div key={n._id} className="px-5 py-3">
                  <p className="text-sm font-medium text-gray-800">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

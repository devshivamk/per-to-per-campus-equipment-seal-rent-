import { useState, useEffect } from 'react';
import { Bell, CheckCheck, Clock, Check, Calendar, ShoppingCart, ShieldAlert, Sparkles } from 'lucide-react';
import { getNotifications, markAsRead, markAllRead } from '../../api/notifications';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { timeAgo } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [pagination, setPagination] = useState(null);

  const fetchNotifs = (page = 1) => {
    setLoading(true);
    getNotifications({ page, limit: 12, unreadOnly: unreadOnly ? 'true' : 'false' })
      .then(({ data }) => {
        setNotifications(data.notifications || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotifs(1);
  }, [unreadOnly]);

  const handleMarkOne = async (id) => {
    try {
      await markAsRead(id);
      setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      toast.success('All notifications marked as read');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'BOOKING': return <Calendar className="h-4 w-4 text-blue-600" />;
      case 'ORDER': return <ShoppingCart className="h-4 w-4 text-green-600" />;
      case 'ADMIN': return <ShieldAlert className="h-4 w-4 text-orange-600" />;
      default: return <Bell className="h-4 w-4 text-primary-600" />;
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">Updates on your bookings, orders, and listings</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setUnreadOnly(!unreadOnly)}
            className={`text-xs px-3 py-2 rounded-lg font-medium border transition-colors ${
              unreadOnly ? 'bg-primary-50 border-primary-300 text-primary-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {unreadOnly ? 'Showing Unread' : 'Filter Unread'}
          </button>
          <button
            onClick={handleMarkAll}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
          >
            <CheckCheck className="h-4 w-4" /> Mark All as Read
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description={unreadOnly ? "You're all caught up on unread notifications!" : "You will receive updates here whenever someone interacts with your listings."}
        />
      ) : (
        <div className="card divide-y divide-gray-100">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`p-4 flex items-start justify-between gap-4 transition-colors ${
                !n.isRead ? 'bg-primary-50/40' : 'hover:bg-gray-50/60'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-gray-100 flex-shrink-0 mt-0.5">
                  {getIcon(n.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">{n.title}</h3>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-primary-600 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">{n.message}</p>
                  <span className="text-[11px] text-gray-400 mt-2 block">{timeAgo(n.createdAt)}</span>
                </div>
              </div>

              {!n.isRead && (
                <button
                  onClick={() => handleMarkOne(n._id)}
                  title="Mark as read"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <Pagination meta={pagination} onPageChange={(p) => fetchNotifs(p)} />
    </div>
  );
}

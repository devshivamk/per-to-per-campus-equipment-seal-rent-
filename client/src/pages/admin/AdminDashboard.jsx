import { useState, useEffect } from 'react';
import { Users, Package, ShoppingCart, Calendar, AlertTriangle, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { getAdminStats } from '../../api/admin';
import StatsCard from '../../components/dashboard/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then(({ data }) => setStats(data.stats))
      .catch(() => toast.error('Failed to fetch platform metrics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-20" size="lg" />;
  if (!stats) return <div className="text-center py-20 text-gray-500">Failed to load admin telemetry.</div>;

  const chartData = (stats.charts?.monthlyBookings || []).map((b) => ({
    name: `${b._id.month}/${b._id.year}`,
    bookings: b.count,
    revenue: b.revenue,
  }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Platform Overview & Telemetry</h1>
        <p className="text-gray-500 text-sm mt-1">Real-time statistics across students, listings, rentals, and orders</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Registered Students"
          value={stats.users?.total || 0}
          subtitle={`${stats.users?.verified || 0} campus verified`}
          icon={Users}
          color="blue"
        />
        <StatsCard
          title="Active Listings"
          value={stats.products?.approved || 0}
          subtitle={`${stats.products?.pending || 0} pending review`}
          icon={Package}
          color="primary"
        />
        <StatsCard
          title="Rental Bookings"
          value={stats.rentals?.total || 0}
          subtitle={`${stats.rentals?.active || 0} currently active`}
          icon={Calendar}
          color="teal"
        />
        <StatsCard
          title="Completed Orders"
          value={stats.orders?.completed || 0}
          subtitle={`${stats.orders?.total || 0} all-time orders`}
          icon={ShoppingCart}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Activity Chart */}
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary-600" /> Monthly Rental Activity
          </h2>
          <div className="h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(val, name) => [name === 'revenue' ? formatCurrency(val) : val, name === 'revenue' ? 'Revenue' : 'Bookings']}
                  />
                  <Bar dataKey="bookings" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Bookings" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-gray-400">
                No monthly transactions recorded yet
              </div>
            )}
          </div>
        </div>

        {/* Moderation & Dispute Quick View */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" /> Attention Required
          </h2>
          <div className="space-y-4">
            <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs text-amber-800 font-semibold">Pending Listings</p>
                <p className="text-xl font-bold text-amber-900">{stats.products?.pending || 0}</p>
              </div>
              <Clock className="h-6 w-6 text-amber-500" />
            </div>

            <div className="p-3 bg-red-50/70 border border-red-200/60 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs text-red-800 font-semibold">Open Reports & Disputes</p>
                <p className="text-xl font-bold text-red-900">{stats.reports?.open || 0}</p>
              </div>
              <AlertTriangle className="h-6 w-6 text-red-500" />
            </div>

            <div className="p-3 bg-green-50/70 border border-green-200/60 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs text-green-800 font-semibold">Active In-Flight Rentals</p>
                <p className="text-xl font-bold text-green-900">{stats.rentals?.active || 0}</p>
              </div>
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

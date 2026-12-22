import { useState, useEffect } from 'react';
import { Search, ShieldAlert, ShieldCheck, UserCheck, UserX, User } from 'lucide-react';
import { getAdminUsers, updateUserStatus } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState(null);

  const fetchUsers = (page = 1) => {
    setLoading(true);
    getAdminUsers({ page, limit: 10, search })
      .then(({ data }) => {
        setUsers(data.users || []);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load user accounts'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers(1);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const handleToggleSuspend = async (user) => {
    try {
      const { data } = await updateUserStatus(user._id, { isSuspended: !user.isSuspended });
      toast.success(`User ${data.user.name} ${data.user.isSuspended ? 'suspended' : 're-activated'}`);
      setUsers(users.map((u) => (u._id === user._id ? data.user : u)));
    } catch {
      toast.error('Failed to change suspension state');
    }
  };

  const handleToggleVerify = async (user) => {
    try {
      const { data } = await updateUserStatus(user._id, { isVerified: !user.isVerified });
      toast.success(`Student verification updated for ${data.user.name}`);
      setUsers(users.map((u) => (u._id === user._id ? data.user : u)));
    } catch {
      toast.error('Failed to update verification state');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student & User Management</h1>
          <p className="text-gray-500 text-sm mt-1">Audit student accounts, grant campus verification, or suspend abusive profiles</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
          <button type="submit" className="btn-primary text-sm py-2">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner className="py-20" size="lg" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">College / Dept</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Campus Verified</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-xs">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{u.name}</p>
                        <p className="text-xs text-gray-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    <p className="font-medium text-gray-800">{u.college || '—'}</p>
                    <p className="text-xs text-gray-400">{u.branch || 'General'}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleToggleVerify(u)}
                      className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                        u.isVerified
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {u.isVerified ? <ShieldCheck className="h-3.5 w-3.5 text-green-600" /> : <ShieldAlert className="h-3.5 w-3.5" />}
                      {u.isVerified ? 'Verified' : 'Unverified'}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                      u.isSuspended ? 'bg-red-100 text-red-700' : 'bg-green-50 text-green-700'
                    }`}>
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleSuspend(u)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg font-medium inline-flex items-center gap-1 ${
                          u.isSuspended
                            ? 'btn-secondary text-green-600 border-green-600 hover:bg-green-50'
                            : 'btn-ghost text-red-600 hover:bg-red-50'
                        }`}
                      >
                        {u.isSuspended ? <UserCheck className="h-3.5 w-3.5" /> : <UserX className="h-3.5 w-3.5" />}
                        {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t border-gray-100">
            <Pagination meta={pagination} onPageChange={(p) => fetchUsers(p)} />
          </div>
        </div>
      )}
    </div>
  );
}

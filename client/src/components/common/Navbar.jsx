import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Bell, Menu, X, ChevronDown, User, LogOut, Package, Plus, Heart, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getNotifications } from '../../api/notifications';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    getNotifications({ limit: 8 })
      .then(({ data }) => {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setUserDropdown(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary-600 text-white p-1.5 rounded-lg">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-primary-700">CampusGear</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/browse" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">Browse</Link>
            <Link to="/browse?listingType=RENT" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">Rent</Link>
            <Link to="/browse?listingType=SALE" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">Buy</Link>
            {isAuthenticated && (
              <Link to="/listings/add" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">List Equipment</Link>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2" ref={dropRef}>
            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => { setNotifOpen(!notifOpen); setUserDropdown(false); }}
                    className="relative p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50">
                      <div className="p-3 border-b flex justify-between items-center">
                        <span className="font-semibold text-gray-800 text-sm">Notifications</span>
                        <Link to="/notifications" className="text-xs text-primary-600 hover:underline" onClick={() => setNotifOpen(false)}>View all</Link>
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="text-center text-gray-500 text-sm py-6">No notifications</p>
                        ) : notifications.map(n => (
                          <div key={n._id} className={`px-4 py-3 border-b last:border-0 hover:bg-gray-50 ${!n.isRead ? 'bg-primary-50' : ''}`}>
                            <p className="text-sm font-medium text-gray-800">{n.title}</p>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setUserDropdown(!userDropdown); setNotifOpen(false); }}
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden">
                      {user?.profileImage
                        ? <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                        : <span className="text-primary-700 font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
                      }
                    </div>
                    <span className="hidden md:block text-sm font-medium text-gray-700">{user?.name?.split(' ')[0]}</span>
                    <ChevronDown className="h-4 w-4 text-gray-500 hidden md:block" />
                  </button>

                  {userDropdown && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-1">
                      <div className="px-4 py-2 border-b">
                        <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                      {user?.role === 'admin' ? (
                        <Link to="/admin" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                        </Link>
                      ) : (
                        <Link to="/dashboard" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          <LayoutDashboard className="h-4 w-4" /> Dashboard
                        </Link>
                      )}
                      <Link to="/my-listings" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <Package className="h-4 w-4" /> My Listings
                      </Link>
                      <Link to="/listings/add" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <Plus className="h-4 w-4" /> Add Equipment
                      </Link>
                      <Link to="/wishlist" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <Heart className="h-4 w-4" /> Wishlist
                      </Link>
                      <Link to="/profile" onClick={() => setUserDropdown(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <User className="h-4 w-4" /> Profile
                      </Link>
                      <div className="border-t mt-1">
                        <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                          <LogOut className="h-4 w-4" /> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm">Log in</Link>
                <Link to="/register" className="btn-primary text-sm">Sign up</Link>
              </div>
            )}

            {/* Mobile toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pb-4 pt-2 space-y-1">
          <Link to="/browse" className="block py-2 text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Browse</Link>
          <Link to="/browse?listingType=RENT" className="block py-2 text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Rent Equipment</Link>
          <Link to="/browse?listingType=SALE" className="block py-2 text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Buy Equipment</Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="block py-2 text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <Link to="/listings/add" className="block py-2 text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Add Equipment</Link>
              <Link to="/profile" className="block py-2 text-gray-700 font-medium" onClick={() => setMobileOpen(false)}>Profile</Link>
              <button onClick={handleLogout} className="block py-2 text-red-600 font-medium w-full text-left">Logout</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" className="btn-secondary flex-1 justify-center" onClick={() => setMobileOpen(false)}>Log in</Link>
              <Link to="/register" className="btn-primary flex-1 justify-center" onClick={() => setMobileOpen(false)}>Sign up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

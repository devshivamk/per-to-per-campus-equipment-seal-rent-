import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Common
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';
import DashboardLayout from './components/dashboard/DashboardLayout';

// Public pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import BrowseEquipment from './pages/browse/BrowseEquipment';
import ProductDetail from './pages/browse/ProductDetail';
import BookingPage from './pages/browse/BookingPage';
import ReviewsPage from './pages/reviews/ReviewsPage';
import NotFound from './pages/NotFound';

// Student pages
import Dashboard from './pages/student/Dashboard';
import MyRentals from './pages/student/MyRentals';
import MyOrders from './pages/student/MyOrders';
import Wishlist from './pages/student/Wishlist';
import Profile from './pages/student/Profile';
import AddEquipment from './pages/listings/AddEquipment';
import EditListing from './pages/listings/EditListing';
import MyListings from './pages/listings/MyListings';
import OwnerRentalManagement from './pages/owner/OwnerRentalManagement';
import NotificationsPage from './pages/notifications/NotificationsPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ProductModeration from './pages/admin/ProductModeration';
import BookingOrderManagement from './pages/admin/BookingOrderManagement';
import ReportsDisputes from './pages/admin/ReportsDisputes';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
        <Routes>
          {/* Public Storefront Routes with Navbar & Footer */}
          <Route path="/" element={<><Navbar /><Landing /><Footer /></>} />
          <Route path="/browse" element={<><Navbar /><BrowseEquipment /><Footer /></>} />
          <Route path="/products/:id" element={<><Navbar /><ProductDetail /><Footer /></>} />
          <Route path="/products/:productId/reviews" element={<><Navbar /><ReviewsPage /><Footer /></>} />

          {/* Auth Pages (Clean full page) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Rental booking flow */}
          <Route
            path="/booking/:productId"
            element={
              <ProtectedRoute>
                <Navbar />
                <BookingPage />
                <Footer />
              </ProtectedRoute>
            }
          />

          {/* Protected Student Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-rentals"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MyRentals />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MyOrders />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-listings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MyListings />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/listings/add"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <AddEquipment />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/listings/edit/:id"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <EditListing />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/rentals"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <OwnerRentalManagement />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Wishlist />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <NotificationsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <RoleGuard roles={['admin']}>
                  <DashboardLayout>
                    <AdminDashboard />
                  </DashboardLayout>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <RoleGuard roles={['admin']}>
                  <DashboardLayout>
                    <UserManagement />
                  </DashboardLayout>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <ProtectedRoute>
                <RoleGuard roles={['admin']}>
                  <DashboardLayout>
                    <ProductModeration />
                  </DashboardLayout>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute>
                <RoleGuard roles={['admin']}>
                  <DashboardLayout>
                    <BookingOrderManagement />
                  </DashboardLayout>
                </RoleGuard>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute>
                <RoleGuard roles={['admin']}>
                  <DashboardLayout>
                    <ReportsDisputes />
                  </DashboardLayout>
                </RoleGuard>
              </ProtectedRoute>
            }
          />

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout, PublicLayout, UserLayout } from './components/Layouts';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { LabProvider } from './context/LabContext';
import { ToastProvider } from './context/ToastContext';

// Public pages
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Admin pages
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminEquipmentDetailPage } from './pages/admin/AdminEquipmentDetailPage';
import { AdminEquipmentFormPage } from './pages/admin/AdminEquipmentFormPage';
import { AdminEquipmentListPage } from './pages/admin/AdminEquipmentListPage';
import { AdminNotificationsPage } from './pages/admin/AdminNotificationsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminRentalDetailPage } from './pages/admin/AdminRentalDetailPage';
import { AdminRentalsPage } from './pages/admin/AdminRentalsPage';
import { AdminReturnsPage } from './pages/admin/AdminReturnsPage';
import { AdminUserDetailPage } from './pages/admin/AdminUserDetailPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

// User pages
import { UserCatalogPage } from './pages/user/UserCatalogPage';
import { UserDashboardPage } from './pages/user/UserDashboardPage';
import { UserEquipmentDetailPage } from './pages/user/UserEquipmentDetailPage';
import { UserMyRentalsPage } from './pages/user/UserMyRentalsPage';
import { UserNotificationsPage } from './pages/user/UserNotificationsPage';
import { UserProfilePage } from './pages/user/UserProfilePage';
import { UserRentalDetailPage } from './pages/user/UserRentalDetailPage';
import { UserRentalRequestPage } from './pages/user/UserRentalRequestPage';
import { UserReturnPage } from './pages/user/UserReturnPage';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <LabProvider>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="equipment" element={<AdminEquipmentListPage />} />
                <Route path="equipment/new" element={<AdminEquipmentFormPage />} />
                <Route path="equipment/:id" element={<AdminEquipmentDetailPage />} />
                <Route path="equipment/:id/edit" element={<AdminEquipmentFormPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="users/:id" element={<AdminUserDetailPage />} />
                <Route path="rentals" element={<AdminRentalsPage />} />
                <Route path="rentals/:id" element={<AdminRentalDetailPage />} />
                <Route path="returns" element={<AdminReturnsPage />} />
                <Route path="notifications" element={<AdminNotificationsPage />} />
                <Route path="profile" element={<AdminProfilePage />} />
              </Route>

              {/* User Routes */}
              <Route
                path="/user"
                element={
                  <ProtectedRoute allowedRoles={['USER']}>
                    <UserLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<UserDashboardPage />} />
                <Route path="catalog" element={<UserCatalogPage />} />
                <Route path="catalog/:id" element={<UserEquipmentDetailPage />} />
                <Route path="request" element={<UserRentalRequestPage />} />
                <Route path="request/:equipmentId" element={<UserRentalRequestPage />} />
                <Route path="rentals" element={<UserMyRentalsPage />} />
                <Route path="rentals/:id" element={<UserRentalDetailPage />} />
                <Route path="returns" element={<UserReturnPage />} />
                <Route path="notifications" element={<UserNotificationsPage />} />
                <Route path="profile" element={<UserProfilePage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </LabProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

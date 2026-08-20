import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductManagerPage from './pages/ProductManagerPage';
import CategoryManagerPage from './pages/CategoryManagerPage';
import EnquiryCRMPage from './pages/EnquiryCRMPage';
import BannerManagerPage from './pages/BannerManagerPage';
import SimpleBannerManagerPage from './pages/SimpleBannerManagerPage';
import OrderManagerPage from './pages/OrderManagerPage';
import StaffManagerPage from './pages/StaffManagerPage';
import CustomersPage from './pages/CustomersPage';
import QuotesPage from './pages/QuotesPage';
import { AuthProvider, useAuth } from './context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <AdminLayout>{children}</AdminLayout>;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_PRODUCT_MANAGER']}>
                <ProductManagerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_PRODUCT_MANAGER']}>
                <CategoryManagerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enquiries"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_PRODUCT_MANAGER', 'ROLE_SALES']}>
                <EnquiryCRMPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_PRODUCT_MANAGER', 'ROLE_SALES']}>
                <OrderManagerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_PRODUCT_MANAGER', 'ROLE_SALES']}>
                <CustomersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quotes"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_PRODUCT_MANAGER', 'ROLE_SALES']}>
                <QuotesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/banners"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN', 'ROLE_PRODUCT_MANAGER']}>
                <SimpleBannerManagerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN']}>
                <StaffManagerPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

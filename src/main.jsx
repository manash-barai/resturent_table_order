import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { store } from './store';
import { AuthBootstrap } from './components/AuthBootstrap';
import { ProtectedRoute } from './components/ProtectedRoute';
import './admin.css';
import { Navigate, Route, Routes } from 'react-router-dom';
import './index.css';

const AdminLayout = lazy(() => import('./layouts/AdminLayout').then((module) => ({ default: module.AdminLayout })));
const Login = lazy(() => import('./pages/Login').then((module) => ({ default: module.Login })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((module) => ({ default: module.AdminDashboard })));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts').then((module) => ({ default: module.AdminProducts })));
const AdminSales = lazy(() => import('./pages/admin/AdminSales').then((module) => ({ default: module.AdminSales })));
const AdminProfit = lazy(() => import('./pages/admin/AdminProfit').then((module) => ({ default: module.AdminProfit })));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers').then((module) => ({ default: module.AdminCustomers })));
const AdminStaff = lazy(() => import('./pages/admin/AdminStaff').then((module) => ({ default: module.AdminStaff })));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AuthBootstrap>
          <Suspense fallback={<div className="route-loading">Loading page…</div>}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="sales" element={<AdminSales />} />
                  <Route path="profit" element={<AdminProfit />} />
                  <Route path="customers" element={<AdminCustomers />} />
                  <Route path="staff" element={<AdminStaff />} />
                </Route>
              </Route>
              <Route element={<ProtectedRoute allowedRoles={['admin', 'waiter']} />}>
                <Route path="/" element={<App />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AuthBootstrap>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

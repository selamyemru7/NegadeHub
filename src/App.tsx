import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import Login from './pages/Login';
import Register from './pages/Register';
import RetailerDashboard from './pages/retailer/Dashboard';
import SupplierDashboard from './pages/supplier/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import DeliveryDashboard from './pages/delivery/Dashboard';
import ProductDetails from './pages/retailer/ProductDetails';
import Cart from './pages/retailer/Cart';
import Orders from './pages/shared/Orders';
import OrderDetails from './pages/shared/OrderDetails';
import Home from './pages/public/Home';
import About from './pages/public/About';
import ContactUs from './pages/public/ContactUs';
import PrivacyPolicy from './pages/public/PrivacyPolicy';
import TermsOfService from './pages/public/TermsOfService';
import { UserRole } from './types';
import { getRoleHomePath, hasRequiredRole, SHARED_AUTHORIZED_ROLES } from './lib/rbac';

const ProtectedRoute: React.FC<{ children: React.ReactNode, roles?: UserRole[] }> = ({ children, roles }) => {
  const { user, profile, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!profile) return <Navigate to="/register" replace state={{ from: location.pathname }} />;
  if (profile.isSuspended) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-6">
          <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto text-red-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Account Restricted</h2>
          <p className="text-slate-400">Your account has been suspended by the platform administration. Please contact support if you believe this is an error.</p>
          <button 
            onClick={() => logout()}
            className="text-indigo-400 font-bold uppercase tracking-widest text-xs hover:text-indigo-300 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }
  if (!hasRequiredRole(profile.role, roles)) {
    return (
      <Navigate
        to="/unauthorized"
        replace
        state={{
          attemptedPath: location.pathname,
          fallbackPath: getRoleHomePath(profile.role),
        }}
      />
    );
  }

  return <>{children}</>;
};

const RoleRedirect = () => {
  const { profile } = useAuth();
  if (!profile) return <Navigate to="/register" />;
  return <Navigate to={getRoleHomePath(profile.role)} replace />;
};

const UnauthorizedPage: React.FC = () => {
  const location = useLocation();
  const { profile } = useAuth();
  const fallbackPath = (location.state as { fallbackPath?: string } | null)?.fallbackPath || (profile ? getRoleHomePath(profile.role) : '/');
  const attemptedPath = (location.state as { attemptedPath?: string } | null)?.attemptedPath;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-3xl border border-white/10 bg-slate-900/70 p-8 space-y-6 text-center">
        <h1 className="text-3xl font-black tracking-tight">Access Denied</h1>
        <p className="text-slate-300">
          You do not have permission to view this page with your current role.
        </p>
        {attemptedPath && (
          <p className="text-xs font-mono text-slate-400 break-all">
            Attempted route: {attemptedPath}
          </p>
        )}
        <div className="flex items-center justify-center gap-3">
          <Link to={fallbackPath} className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 font-bold">
            Go to my dashboard
          </Link>
          <Link to="/" className="px-5 py-3 rounded-2xl border border-white/15 hover:bg-white/5 font-bold">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
};

const SupportQuickLinks: React.FC = () => {
  const location = useLocation();
  const links = [
    { to: '/home', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/contact-us', label: 'Contact' },
  ];

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[90]">
      <div className="bg-white/95 backdrop-blur border border-[var(--border)] rounded-full px-3 py-2 shadow-xl flex items-center gap-2">
        {links.map((link) => {
          const active = location.pathname === link.to;
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                active ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)] hover:bg-[var(--surface-alt)]'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <CartProvider>
        <BrowserRouter>
          <SupportQuickLinks />
          <Routes>
            <Route path="/home" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact-us" element={<ContactUs />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/contact" element={<Navigate to="/contact-us" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<ProtectedRoute roles={SHARED_AUTHORIZED_ROLES}><UnauthorizedPage /></ProtectedRoute>} />
            
            <Route path="/" element={<ProtectedRoute><RoleRedirect /></ProtectedRoute>} />

            {/* Retailer Routes */}
            <Route path="/retailer" element={<ProtectedRoute roles={[UserRole.RETAILER]}><RetailerDashboard /></ProtectedRoute>} />
            <Route path="/retailer/product/:id" element={<ProtectedRoute roles={[UserRole.RETAILER]}><ProductDetails /></ProtectedRoute>} />
            <Route path="/retailer/cart" element={<ProtectedRoute roles={[UserRole.RETAILER]}><Cart /></ProtectedRoute>} />
            
            {/* Supplier Routes */}
            <Route path="/supplier" element={<ProtectedRoute roles={[UserRole.SUPPLIER]}><SupplierDashboard /></ProtectedRoute>} />
            
            {/* Delivery Routes */}
            <Route path="/delivery" element={<ProtectedRoute roles={[UserRole.DELIVERY_AGENT]}><DeliveryDashboard /></ProtectedRoute>} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute roles={[UserRole.ADMIN]}><AdminDashboard /></ProtectedRoute>} />
            
            {/* Shared Secure Routes */}
            <Route path="/orders" element={<ProtectedRoute roles={SHARED_AUTHORIZED_ROLES}><Orders /></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute roles={SHARED_AUTHORIZED_ROLES}><OrderDetails /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />

          </Routes>
        </BrowserRouter>
        </CartProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;

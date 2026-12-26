import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import AppShell from '@/components/layout/AppShell';
import StoreManagerPage from '@/pages/StoreManager';
import SupportDashboard from '@/pages/SupportDashboard';
import DriverApp from '@/pages/DriverApp';
import Home from '@/pages/Home';
import Chat from '@/pages/Chat';
import Orders from '@/pages/Orders';
import Analytics from '@/pages/Analytics';
import Profile from '@/pages/Profile';
import Presentation from '@/pages/Presentation';
import Products from '@/pages/Products';
import ProductVideo from '@/pages/ProductVideo';
import Documentation from '@/pages/Documentation';
import FlowDiagram from '@/pages/FlowDiagram';
import Shop from '@/pages/Shop';
import AdminDashboard from '@/pages/AdminDashboard';
import CustomerApp from '@/pages/CustomerApp';
import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import AamadmiLogo from './components/AamadmiLogo';

const RoleGate = () => {
  const [role, setRole] = useState(null);
  const [storeRole, setStoreRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.auth.me().then(async u => {
      setRole(u?.role || 'user');
      // Check for store-level role assignment
      try {
        const roles = await base44.entities.UserStoreRole.filter({ user_id: u.id, is_active: true });
        if (roles.length > 0) {
        const driverRole = roles.find(r => r.store_role === 'driver');
        setStoreRole(driverRole ? driverRole.store_role : roles[0].store_role);
      }
      } catch(e) {}
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  if (role === 'admin') return <AdminDashboard />;
  if (storeRole === 'driver') return <DriverApp />;
  if (storeRole === 'store_manager' || storeRole === 'store_staff') return <StoreManagerPage />;
  return <CustomerApp />;
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <AamadmiLogo className="h-12 w-auto rounded-xl" />
          <div className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        {/* Role-based home — admin or customer */}
        <Route path="/" element={<RoleGate />} />
        {/* Admin & internal routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        {/* Customer routes */}
        <Route path="/customer" element={<CustomerApp />} />
        {/* Legacy / shared routes */}
        <Route element={<AppShell />}>
          <Route path="/home-legacy" element={<Home />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/products" element={<Products />} />
        </Route>
        <Route path="/presentation" element={<Presentation />} />
        <Route path="/video" element={<ProductVideo />} />
        <Route path="/docs" element={<Documentation />} />
        <Route path="/flow" element={<FlowDiagram />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/store-manager" element={<StoreManagerPage />} />
        <Route path="/support" element={<SupportDashboard />} />
        <Route path="/driver" element={<DriverApp />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
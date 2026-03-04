import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './providers/AuthProvider';
import { useAuthStore } from './store/authStore';
import { MainLayout } from './components/layout/MainLayout';

import Login from './pages/auth/Login';
import CSHome from './pages/cs/Home';
import CSInput from './pages/cs/Input';
import Stocks from './pages/cs/Stocks';
import HistoryLogbook from './pages/cs/History';
import Profile from './pages/cs/Profile';
import AdminDashboard from './pages/admin/Dashboard';
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<MainLayout />}>
            {/* Protected Routes inside the Layout */}
            <Route index element={<RoleBasedRedirect />} />
            <Route path="cs/home" element={<CSHome />} />
            <Route path="cs/input" element={<CSInput />} />
            <Route path="cs/stocks" element={<Stocks />} />
            <Route path="cs/history" element={<HistoryLogbook />} />
            <Route path="cs/profile" element={<Profile />} />
            <Route path="admin/dashboard" element={<AdminDashboard />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// Simple component to redirect user based on their role
function RoleBasedRedirect() {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/cs/home" replace />;
}

export default App;

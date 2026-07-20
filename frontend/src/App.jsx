import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import SplashScreen from './components/SplashScreen';
import RoleRoute from './components/RoleRoute';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Register from './pages/Register';
import Login from './pages/Login';
import RegisterBusiness from './pages/RegisterBusiness';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Movements from './pages/Movements';
import Alerts from './pages/Alerts';
import Simulation from './pages/Simulation';
import Profile from './pages/Profile';
import Users from './pages/Users';
import Categories from './pages/Categories';
import Suppliers from './pages/Suppliers';
import Sales from './pages/Sales';
import Reports from './pages/Reports';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  const { user } = useAuth();
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem('splashShown');
  });

  useEffect(() => {
    if (!showSplash) return;
    const timer = setTimeout(() => {
      sessionStorage.setItem('splashShown', 'true');
      setShowSplash(false);
    }, 3200);
    return () => clearTimeout(timer);
  }, [showSplash]);

  if (showSplash) {
    return <SplashScreen onFinish={() => {
      sessionStorage.setItem('splashShown', 'true');
      setShowSplash(false);
    }} />;
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/register-business" element={<PrivateRoute><RegisterBusiness /></PrivateRoute>} />
      <Route path="/*" element={
        <Layout>
          <Routes>
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
            <Route path="/movements" element={<PrivateRoute><Movements /></PrivateRoute>} />
            <Route path="/sales" element={<PrivateRoute><Sales /></PrivateRoute>} />
            <Route path="/alerts" element={<PrivateRoute><Alerts /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            {/* Solo admin */}
            <Route path="/simulation" element={<PrivateRoute><RoleRoute roles={['admin']}><Simulation /></RoleRoute></PrivateRoute>} />
            <Route path="/users" element={<PrivateRoute><RoleRoute roles={['admin']}><Users /></RoleRoute></PrivateRoute>} />
            <Route path="/categories" element={<PrivateRoute><RoleRoute roles={['admin']}><Categories /></RoleRoute></PrivateRoute>} />
            <Route path="/suppliers" element={<PrivateRoute><RoleRoute roles={['admin']}><Suppliers /></RoleRoute></PrivateRoute>} />
            <Route path="/reports" element={<PrivateRoute><RoleRoute roles={['admin']}><Reports /></RoleRoute></PrivateRoute>} />
          </Routes>
        </Layout>
      } />
    </Routes>
  );
}
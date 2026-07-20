import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Sidebar from './Sidebar';
import OfflinePanel from './OfflinePanel';
import useOnlineStatus from '../hooks/useOnlineStatus';
import { FiMenu, FiX, FiWifi, FiWifiOff, FiClock, FiSun, FiMoon } from 'react-icons/fi';

const pageTitles = {
  '/dashboard': 'Dashboard', '/products': 'Productos', '/movements': 'Movimientos',
  '/categories': 'Categorías', '/suppliers': 'Proveedores', '/sales': 'Ventas',
  '/alerts': 'Alertas', '/simulation': 'Simulación', '/profile': 'Perfil', '/users': 'Usuarios',
  '/reports': 'Reportes',
};

export default function Layout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const { mode, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 768);
  const { isOnline, syncPending, pendingActions } = useOnlineStatus();

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isDark = mode === 'dark';
  const pageTitle = pageTitles[location.pathname] || '';

  return (
    <div style={{
      minHeight: '100vh',
      background: isDark ? '#0d1117' : '#f8fafc',
      transition: 'background-color 0.3s ease',
    }}>
      <style>{`
        @keyframes pulseDot { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      `}</style>

      <Sidebar
        isOpen={isDesktop || sidebarOpen}
        isMobile={!isDesktop}
        onClose={() => setSidebarOpen(false)}
      />

      <div style={{
        transition: 'margin-left 0.25s ease, background-color 0.3s ease',
        minHeight: '100vh',
        marginLeft: isDesktop && user ? 250 : 0,
      }}>
        {user && (
          <header style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 1.5rem', height: 56,
            background: isDark ? 'rgba(13,17,23,0.85)' : 'rgba(255,255,255,0.85)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
            position: 'sticky', top: 0, zIndex: 45,
            transition: 'background-color 0.3s ease',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {!isDesktop && (
                <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
                  width: 34, height: 34, borderRadius: 8, border: 'none',
                  background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                  color: isDark ? 'rgba(241,245,249,0.7)' : 'rgba(15,23,42,0.7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                }} title="Toggle sidebar">
                  {sidebarOpen ? <FiX size={16} /> : <FiMenu size={16} />}
                </button>
              )}
              {pageTitle && <h1 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: isDark ? '#fff' : '#0f172a', letterSpacing: '-0.01em' }}>{pageTitle}</h1>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={toggleTheme} style={{
                width: 34, height: 34, borderRadius: 8, border: 'none',
                background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                color: isDark ? '#f59e0b' : '#6366f1',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: '1rem',
                transition: 'all 0.3s ease',
              }} title={isDark ? 'Modo claro' : 'Modo oscuro'}>
                <span style={{ display: 'inline-block', transition: 'transform 0.4s ease', transform: isDark ? 'rotate(0deg)' : 'rotate(180deg)' }}>
                  {isDark ? <FiSun size={15} /> : <FiMoon size={15} />}
                </span>
              </button>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '4px 12px', borderRadius: 8,
                fontSize: '0.7rem', fontWeight: 600,
                background: isOnline
                  ? (isDark ? 'rgba(16,185,129,0.12)' : 'rgba(5,150,105,0.1)')
                  : (isDark ? 'rgba(245,158,11,0.12)' : 'rgba(217,119,6,0.1)'),
                color: isOnline ? (isDark ? '#10b981' : '#059669') : (isDark ? '#f59e0b' : '#d97706'),
                border: `1px solid ${isOnline
                  ? (isDark ? 'rgba(16,185,129,0.2)' : 'rgba(5,150,105,0.2)')
                  : (isDark ? 'rgba(245,158,11,0.2)' : 'rgba(217,119,6,0.2)')}`,
              }}>
                {isOnline ? <FiWifi size={11} /> : <FiWifiOff size={11} />}
                <span>{isOnline ? 'En línea' : 'Sin conexión'}</span>
                <span style={{
                  width: 5, height: 5, borderRadius: '50%',
                  backgroundColor: isOnline ? (isDark ? '#10b981' : '#059669') : (isDark ? '#f59e0b' : '#d97706'),
                  animation: 'pulseDot 1.5s ease-in-out infinite',
                }} />
              </div>
              {syncPending > 0 && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '4px 10px', borderRadius: 8,
                  fontSize: '0.7rem', fontWeight: 600,
                  background: isDark ? 'rgba(239,68,68,0.15)' : 'rgba(220,38,38,0.1)',
                  color: isDark ? '#ef4444' : '#dc2626',
                  border: `1px solid ${isDark ? 'rgba(239,68,68,0.2)' : 'rgba(220,38,38,0.2)'}`,
                }}>
                  <FiClock size={11} />
                  <span>{syncPending}</span>
                </div>
              )}
            </div>
          </header>
        )}
        <main style={{
          padding: '1.5rem 2rem',
          maxWidth: 1200, margin: '0 auto',
          transition: 'color 0.3s ease',
        }}>{children}</main>
      </div>
      <OfflinePanel isOnline={isOnline} syncPending={syncPending} pendingActions={pendingActions} />
    </div>
  );
}

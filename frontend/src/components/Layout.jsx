import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import useOnlineStatus from '../hooks/useOnlineStatus';

export default function Layout({ children }) {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 768);
  const { isOnline, syncPending } = useOnlineStatus();

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div style={styles.layout}>
      {(isDesktop || sidebarOpen) && (
  <Sidebar
    isOpen={isDesktop || sidebarOpen}
    isMobile={!isDesktop}
    onClose={() => setSidebarOpen(false)}
  />
)}

      <div style={{
        ...styles.main,
        marginLeft: isDesktop && user ? 260 : 0,
      }}>
        {user && (
          <header style={styles.topbar}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={styles.hamburger}>
              <span style={styles.bar} />
              <span style={styles.bar} />
              <span style={styles.bar} />
            </button>
            <div style={styles.topbarRight}>
              <span style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.85rem',
                color: isOnline ? '#4caf50' : '#ff9800',
                marginRight: 16,
              }}>
                <span style={{
                  width: 8, height: 8,
                  borderRadius: '50%',
                  backgroundColor: isOnline ? '#4caf50' : '#ff9800',
                  display: 'inline-block',
                }} />
                {isOnline ? 'EN LÍNEA' : 'SIN CONEXIÓN'}
                {syncPending > 0 && (
                  <span style={{
                    backgroundColor: '#e94560',
                    color: '#fff',
                    borderRadius: 3,
                    padding: '0 4px',
                    fontSize: '0.8rem',
                  }}>
                    {syncPending}
                  </span>
                )}
              </span>
              <span style={{ color: '#aaa', fontSize: '0.9rem' }}>{user.name}</span>
            </div>
          </header>
        )}

        <main style={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
}

const styles = {
  layout: {
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
  },
  main: {
    transition: 'margin-left 0.3s ease',
    minHeight: '100vh',
  },
  topbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#fff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  hamburger: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 4,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 4,
  },
  bar: {
    display: 'block',
    width: 22,
    height: 2,
    backgroundColor: '#333',
    borderRadius: 1,
  },
  topbarRight: {
    display: 'flex',
    alignItems: 'center',
  },
  content: {
    padding: '1.5rem',
    maxWidth: 1200,
    margin: '0 auto',
  },
};
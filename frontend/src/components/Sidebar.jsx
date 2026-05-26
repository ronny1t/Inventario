import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useOnlineStatus from '../hooks/useOnlineStatus';

export default function Sidebar({ isOpen, isMobile, onClose }) {
  const { user } = useAuth();
  const { isOnline, syncPending } = useOnlineStatus();

  const linkStyle = ({ isActive }) => ({
    display: 'block',
    padding: '0.75rem 1rem',
    color: isActive ? '#e94560' : '#ccc',
    backgroundColor: isActive ? 'rgba(233,69,96,0.1)' : 'transparent',
    textDecoration: 'none',
    borderLeft: isActive ? '3px solid #e94560' : '3px solid transparent',
    fontSize: '0.95rem',
  });

  const allItems = [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/products', label: 'Productos', icon: '📦' },
    { to: '/movements', label: 'Movimientos', icon: '🔄' },
    { to: '/sales', label: 'Ventas', icon: '💰' },
    { to: '/alerts', label: 'Alertas', icon: '⚠️' },
    { to: '/profile', label: 'Perfil', icon: '👤' },
  ];

  const adminItems = [
    { to: '/categories', label: 'Categorías', icon: '🏷️' },
    { to: '/suppliers', label: 'Proveedores', icon: '🚚' },
    { to: '/simulation', label: 'Simulación', icon: '📈' },
    { to: '/users', label: 'Usuarios', icon: '👥' },
  ];

  const navItems = user?.role === 'admin' ? [...allItems, ...adminItems] : allItems;

  if (!user) return null;

  return (
    <>
      {isMobile && isOpen && (
        <div onClick={onClose} style={styles.overlay} />
      )}
      <aside style={{ ...styles.sidebar, transform: isOpen ? 'translateX(0)' : 'translateX(-100%)' }}>
        <div style={styles.header}>
          <h2 style={styles.brand}>Inventario</h2>
          <div style={styles.status}>
            <span style={{
              display: 'inline-block',
              width: 8, height: 8,
              borderRadius: '50%',
              backgroundColor: isOnline ? '#4caf50' : '#ff9800',
              marginRight: 6,
            }} />
            {isOnline ? 'EN LÍNEA' : 'SIN CONEXIÓN'}
            {syncPending > 0 && (
              <span style={styles.pendingBadge}>{syncPending} pendientes</span>
            )}
          </div>
        </div>

        <nav style={styles.nav}>
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} style={linkStyle} onClick={onClose}>
              <span style={{ marginRight: 8 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={styles.footer}>
          <div style={styles.userInfo}>
            <span style={{ color: '#aaa', fontSize: '0.85rem', textTransform: 'capitalize' }}>
              {user.name}
              <span style={{ color: '#e94560', fontSize: '0.75rem', marginLeft: 6 }}>
                ({user.role === 'admin' ? 'Admin' : 'Usuario'})
              </span>
            </span>
            <span style={{ color: '#666', fontSize: '0.75rem' }}>{user.email}</span>
          </div>
          <NavLink to="/" style={{
            display: 'block', width: '100%', padding: '0.5rem',
            backgroundColor: '#e94560', color: '#fff', border: 'none',
            borderRadius: 4, textAlign: 'center', textDecoration: 'none',
            fontSize: '0.9rem', marginTop: 8, boxSizing: 'border-box',
          }} onClick={() => {
            localStorage.removeItem('userInfo');
            onClose();
          }}>
            Cerrar Sesión
          </NavLink>
        </div>
      </aside>
    </>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 99,
  },
  sidebar: {
    position: 'fixed',
    top: 0, left: 0,
    width: 260,
    height: '100vh',
    backgroundColor: '#1a1a2e',
    color: '#fff',
    zIndex: 100,
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.3s ease',
    overflowY: 'auto',
  },
  header: {
    padding: '1.5rem 1rem',
    borderBottom: '1px solid #2a2a3e',
  },
  brand: {
    margin: 0,
    color: '#e94560',
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    marginTop: 8,
    fontSize: '0.85rem',
    color: '#aaa',
  },
  pendingBadge: {
    marginLeft: 8,
    backgroundColor: '#e94560',
    color: '#fff',
    borderRadius: 3,
    padding: '0 4px',
    fontSize: '0.8rem',
  },
  nav: {
    flex: 1,
    padding: '0.5rem 0',
    overflowY: 'auto',
  },
  footer: {
    padding: '1rem',
    borderTop: '1px solid #2a2a3e',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
};
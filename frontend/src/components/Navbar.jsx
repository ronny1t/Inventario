import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useSync from '../hooks/useSync';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isOnline, syncPending } = useSync();

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>Inventario</Link>
      <div>
        {user ? (
          <>
            <Link to="/dashboard" style={styles.link}>Dashboard</Link>
            <Link to="/products" style={styles.link}>Productos</Link>
            <Link to="/movements" style={styles.link}>Movimientos</Link>
            <Link to="/alerts" style={styles.link}>Alertas</Link>
            <Link to="/simulation" style={styles.link}>Simulación</Link>
            <Link to="/profile" style={styles.link}>Perfil</Link>
            <span style={styles.email}>{user.name}</span>
            <div style={styles.statusBadge}>
              {isOnline ? 
                <span style={{ color: '#4caf50' }}>EN LÍNEA</span> : 
                <span style={{ color: '#ff9800' }}>SIN CONEXIÓN</span>
              }
              {syncPending > 0 && (
                <span style={{ 
                  marginLeft: '0.5rem',
                  background: syncPending > 0 ? '#e94560' : '#4caf50',
                  color: '#fff',
                  borderRadius: '3px',
                  padding: '0 4px',
                  fontSize: '0.8rem'
                }}>
                  {syncPending} pendientes
                </span>
              )}
            </div>
            <button onClick={logout} style={styles.btn}>Salir</button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Iniciar Sesión</Link>
            <Link to="/register" style={styles.link}>Registrarse</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    background: '#1a1a2e',
    color: '#fff',
  },
  brand: { color: '#e94560', fontWeight: 'bold', fontSize: '1.3rem', textDecoration: 'none' },
  link: { color: '#fff', marginLeft: '1rem', textDecoration: 'none' },
  email: { marginLeft: '1rem', color: '#aaa' },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    marginLeft: '1rem',
    fontSize: '0.9rem'
  },
  btn: {
    marginLeft: '1rem',
    padding: '0.3rem 0.8rem',
    border: 'none',
    background: '#e94560',
    color: '#fff',
    cursor: 'pointer',
    borderRadius: 4,
  },
};

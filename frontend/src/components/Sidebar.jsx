import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import useOnlineStatus from '../hooks/useOnlineStatus';
import useStockAlerts from '../hooks/useStockAlerts';
import {
  FiGrid, FiPackage, FiRefreshCw, FiShoppingCart, FiAlertTriangle,
  FiUser, FiTag, FiTruck, FiBarChart2, FiUsers, FiLogOut, FiBox, FiFileText,
  FiSun, FiMoon,
} from 'react-icons/fi';
import { getTheme } from '../theme';

const mainNav = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/products', label: 'Productos', icon: FiPackage },
  { to: '/movements', label: 'Movimientos', icon: FiRefreshCw },
  { to: '/sales', label: 'Ventas', icon: FiShoppingCart },
  { to: '/alerts', label: 'Alertas', icon: FiAlertTriangle },
];

const adminNav = [
  { to: '/categories', label: 'Categorías', icon: FiTag },
  { to: '/suppliers', label: 'Proveedores', icon: FiTruck },
  { to: '/simulation', label: 'Simulación', icon: FiBarChart2 },
  { to: '/users', label: 'Usuarios', icon: FiUsers },
  { to: '/reports', label: 'Reportes', icon: FiFileText },
];

export default function Sidebar({ isOpen, isMobile, onClose }) {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const location = useLocation();
  const { isOnline, syncPending } = useOnlineStatus();
  const { alertCount } = useStockAlerts();
  const theme = getTheme(mode);
  const { colors, radius, font } = theme;

  if (!user) return null;

  const handleLogout = () => { logout(); onClose?.(); };
  const isAdmin = user.role === 'admin';
  const navItems = isAdmin ? [...mainNav, ...adminNav] : mainNav;

  const linkStyle = (isActive) => ({
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '0.6rem 1.25rem', textDecoration: 'none',
    fontSize: font.sizeSm, fontWeight: isActive ? 600 : 500,
    color: isActive ? colors.text : colors.textSecondary,
    borderLeft: '3px solid',
    borderColor: isActive ? colors.accent : 'transparent',
    background: isActive ? colors.accentLight : 'transparent',
    transition: 'all 0.15s ease',
    borderRadius: '0 8px 8px 0',
    margin: '1px 10px 1px 0',
    cursor: 'pointer',
    position: 'relative',
  });

  return (
    <>
      {isMobile && isOpen && (
        <div onClick={onClose} style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: colors.overlay, zIndex: 99, backdropFilter: 'blur(6px)',
        }} />
      )}
      <aside style={{
        position: 'fixed', top: 0, left: 0, width: 250,
        height: '100vh', zIndex: 100, overflow: 'hidden',
        transition: 'transform 0.25s ease, background-color 0.3s ease, border-color 0.3s ease',
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        background: mode === 'dark' ? 'rgba(13,17,23,0.92)' : 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRight: `1px solid ${colors.borde}`,
        boxShadow: mode === 'dark' ? '4px 0 32px rgba(0,0,0,0.3)' : '4px 0 32px rgba(0,0,0,0.06)',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '1.25rem',
            borderBottom: `1px solid ${colors.bordeLight}`,
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: radius.md,
              background: colors.accentLight,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <FiBox size={20} color={colors.accent} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: colors.text, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                Inventario
              </h2>
              <span style={{ fontSize: '0.6rem', color: colors.textMuted, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Sistema de Gestión
              </span>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '0.5rem 1.25rem',
            borderBottom: `1px solid ${colors.bordeLight}`,
            fontSize: '0.65rem', fontWeight: 500,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: isOnline ? colors.exito : colors.warning, flexShrink: 0 }} />
            <span style={{ color: colors.textMuted }}>{isOnline ? 'Conectado' : 'Sin conexión'}</span>
            {syncPending > 0 && (
              <span style={{
                marginLeft: 'auto', background: colors.errorLight, color: colors.error,
                borderRadius: 999, padding: '1px 8px', fontSize: '0.6rem', fontWeight: 600,
              }}>
                {syncPending}
              </span>
            )}
          </div>

          <nav style={{ flex: 1, overflowY: 'auto', padding: '0.25rem 0', scrollbarWidth: 'thin' }}>
            <div style={{ padding: '0.75rem 1.25rem 0.35rem', fontSize: '0.6rem', fontWeight: 600, color: colors.textMuted, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Navegación
            </div>
            {navItems.slice(0, mainNav.length).map(item => {
              const isAlerts = item.to === '/alerts';
              return (
                <div key={item.to} style={{ position: 'relative' }}>
                  <NavLink to={item.to} onClick={onClose} style={linkStyle(item.to === location.pathname)}>
                    <item.icon size={17} />
                    <span>{item.label}</span>
                  </NavLink>
                  {isAlerts && alertCount > 0 && (
                    <span style={{
                      position: 'absolute', top: 6, right: 18,
                      background: colors.error, color: '#fff',
                      fontSize: '0.55rem', fontWeight: 700,
                      minWidth: 16, height: 16, borderRadius: 8,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      padding: '0 4px',
                      animation: 'pulseDot 1.5s ease-in-out infinite',
                    }}>
                      {alertCount}
                    </span>
                  )}
                </div>
              );
            })}
            {isAdmin && (
              <>
                <div style={{ padding: '0.75rem 1.25rem 0.35rem', fontSize: '0.6rem', fontWeight: 600, color: colors.textMuted, letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 20 }}>
                  Administración
                </div>
                {adminNav.map(item => (
                  <NavLink key={item.to} to={item.to} onClick={onClose} style={linkStyle(item.to === location.pathname)}>
                    <item.icon size={17} />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </>
            )}
          </nav>

          <div style={{ padding: '0.5rem 1.25rem', borderTop: `1px solid ${colors.bordeLight}` }}>
            <button
              onClick={toggleTheme}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                width: '100%', padding: '0.5rem 0.75rem',
                border: `1px solid ${colors.borde}`,
                borderRadius: radius.sm,
                background: colors.superficie2,
                color: colors.textSecondary,
                fontSize: font.sizeXs, fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {mode === 'dark' ? <FiSun size={13} /> : <FiMoon size={13} />}
              <span>{mode === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
            </button>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '0.8rem 1.25rem',
            borderTop: `1px solid ${colors.bordeLight}`,
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
              background: colors.accentGradient,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 4px 12px ${mode === 'dark' ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.2)'}`,
            }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff' }}>
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: colors.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name}
              </span>
              <span style={{ display: 'block', fontSize: '0.6rem', color: colors.textMuted, textTransform: 'capitalize' }}>
                {user.role === 'admin' ? 'Administrador' : 'Empleado'}
              </span>
            </div>
            <button onClick={handleLogout} style={{
              width: 32, height: 32, borderRadius: '50%', border: 'none',
              background: colors.superficie2, color: colors.textMuted,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
            }} title="Cerrar sesión">
              <FiLogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

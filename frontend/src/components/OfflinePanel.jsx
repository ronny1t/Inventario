import { useState, useEffect, useRef } from 'react';
import { FiChevronDown, FiCheckCircle } from 'react-icons/fi';
import { colors, radius } from '../theme';

const iconMap = { product: '📦', movement: '🔄', sale: '💰', category: '🏷️', supplier: '🏭', action: '📋' };

const getRelativeTime = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return 'ahora';
  const min = Math.floor(sec / 60);
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h}h`;
  return `hace ${Math.floor(h / 24)}d`;
};

export default function OfflinePanel({ isOnline, syncPending, pendingActions }) {
  const [minimized, setMinimized] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState('offline');
  const [animateOut, setAnimateOut] = useState(false);
  const prevOnline = useRef(isOnline);
  const timerRef = useRef(null);
  const [prevItems, setPrevItems] = useState([]);

  useEffect(() => {
    const wasOffline = !prevOnline.current;
    const nowOffline = !isOnline;
    prevOnline.current = isOnline;

    if (nowOffline) {
      clearTimeout(timerRef.current);
      setAnimateOut(false);
      setVisible(true);
      setMode('offline');
      setMinimized(false);
      return;
    }

    if (wasOffline && !nowOffline) {
      setPrevItems([...pendingActions]);
      setMinimized(false);
      setVisible(true);
      setMode('syncComplete');
      setAnimateOut(false);
      timerRef.current = setTimeout(() => {
        setAnimateOut(true);
        setTimeout(() => { setVisible(false); setAnimateOut(false); }, 500);
      }, 3500);
    }

    return () => clearTimeout(timerRef.current);
  }, [isOnline, pendingActions]);

  if (!visible) return null;

  if (minimized && mode === 'offline') {
    return (
      <button onClick={() => setMinimized(false)} style={s.miniBadge} title="Panel offline">
        <span style={s.miniDot} />
        {syncPending > 0 && <span style={s.miniCount}>{syncPending}</span>}
      </button>
    );
  }

  const items = mode === 'syncComplete' ? prevItems : pendingActions;
  const isSync = mode === 'syncComplete';

  return (
    <div style={{ ...s.container, ...(animateOut ? s.fadeOut : s.fadeIn) }}>
      <style>{`
        @keyframes slideUp { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes fadeOut { from { transform: translateY(0); opacity: 1; } to { transform: translateY(24px); opacity: 0; } }
        @keyframes pulseOrange { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.3); } }
        @keyframes badgeFlash {
          0% { background: rgba(255,193,7,0.15); color: #ffc107; }
          100% { background: rgba(76,175,80,0.15); color: #4caf50; }
        }
      `}</style>
      <div style={s.header}>
        <div style={s.headerLeft}>
          <span style={isSync ? s.onlineDot : s.offlineDot} />
          <span style={{ ...s.title, color: isSync ? colors.exito : colors.warning }}>
            {isSync ? 'SINCRONIZADO' : 'SIN CONEXIÓN'}
          </span>
        </div>
        {isSync ? (
          <button onClick={() => { setAnimateOut(true); setTimeout(() => setVisible(false), 500); }} style={s.closeBtn}>
            <FiCheckCircle size={16} />
          </button>
        ) : (
          <button onClick={() => setMinimized(true)} style={s.closeBtn}>
            <FiChevronDown size={16} />
          </button>
        )}
      </div>
      <div style={s.divider} />
      <div style={s.body}>
        {items.length === 0 ? (
          <div style={s.emptyState}>
            <FiCheckCircle size={28} color={colors.exito} />
            <p style={s.emptyText}>Todo sincronizado</p>
          </div>
        ) : (
          items.slice(-10).reverse().map((a, i) => (
            <div key={i} style={s.actionRow}>
              <span style={s.icon}>{iconMap[a.type] || '📋'}</span>
              <div style={s.info}>
                <span style={s.desc}>{a.description}</span>
                <span style={s.time}>{getRelativeTime(a.timestamp)}</span>
              </div>
              <span style={{ ...s.badge, ...(isSync ? { animation: `badgeFlash 0.4s ease forwards`, animationDelay: `${i * 0.12}s` } : s.badgePending) }}>
                {isSync ? 'SINCRONIZADO' : 'PENDIENTE'}
              </span>
            </div>
          ))
        )}
      </div>
      {!isSync && (
        <div style={s.footer}>
          <div style={s.progressTrack}>
            <div style={{ ...s.progressFill, width: syncPending > 0 ? '100%' : '0%' }} />
          </div>
          <span style={s.footerText}>Se sincronizará al recuperar conexión</span>
        </div>
      )}
    </div>
  );
}

const s = {
  container: {
    position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
    width: 320, borderRadius: 16,
    background: 'rgba(15,15,25,0.85)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.1)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    overflow: 'hidden',
  },
  fadeIn: { animation: 'slideUp 0.3s ease' },
  fadeOut: { animation: 'fadeOut 0.4s ease forwards' },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '12px 16px',
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  title: { fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em' },
  offlineDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: colors.warning,
    boxShadow: '0 0 6px rgba(255,193,7,0.6)',
    animation: 'pulseOrange 1.5s ease-in-out infinite',
  },
  onlineDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: colors.exito,
    boxShadow: '0 0 6px rgba(76,175,80,0.6)',
  },
  closeBtn: {
    width: 28, height: 28, borderRadius: radius.sm, border: 'none',
    background: 'rgba(255,255,255,0.06)', color: colors.textSecondary,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', transition: 'background 0.2s',
  },
  divider: { height: 1, background: 'rgba(255,255,255,0.06)', margin: '0 16px' },
  body: {
    padding: '8px 16px', maxHeight: 280, overflowY: 'auto',
    display: 'flex', flexDirection: 'column', gap: 6,
  },
  emptyState: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', gap: 8, padding: '20px 0',
  },
  emptyText: { margin: 0, fontSize: '0.8rem', color: colors.textSecondary },
  actionRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)',
  },
  icon: { fontSize: '1rem' },
  info: { flex: 1, minWidth: 0 },
  desc: { display: 'block', fontSize: '0.75rem', color: '#fff', lineHeight: 1.3 },
  time: { display: 'block', fontSize: '0.65rem', color: colors.textSecondary, marginTop: 2 },
  badge: {
    padding: '2px 8px', borderRadius: radius.sm, fontSize: '0.6rem',
    fontWeight: 700, whiteSpace: 'nowrap',
  },
  badgePending: { background: 'rgba(255,193,7,0.15)', color: colors.warning },
  footer: {
    padding: '10px 16px 12px',
    display: 'flex', flexDirection: 'column', gap: 6,
  },
  progressTrack: {
    height: 3, borderRadius: 2,
    background: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%', borderRadius: 2,
    background: colors.warning,
    transition: 'width 0.4s ease',
  },
  footerText: {
    fontSize: '0.6rem', color: colors.textSecondary,
    textAlign: 'center',
  },
  miniBadge: {
    position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
    width: 56, height: 56, borderRadius: 16,
    background: 'rgba(15,15,25,0.85)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', animation: 'slideUp 0.3s ease', border: 'none',
  },
  miniDot: {
    width: 8, height: 8, borderRadius: '50%',
    background: colors.warning,
    boxShadow: '0 0 6px rgba(255,193,7,0.6)',
    animation: 'pulseOrange 1.5s ease-in-out infinite',
    position: 'absolute', top: 14, left: 14,
  },
  miniCount: {
    position: 'absolute', bottom: 10, right: 10,
    background: colors.errorLight, color: '#fff',
    fontSize: '0.6rem', fontWeight: 700,
    minWidth: 18, height: 18, borderRadius: 9,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
};

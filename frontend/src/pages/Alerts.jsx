import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FiRefreshCw, FiAlertCircle, FiAlertTriangle } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';

export default function Alerts() {
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, glass } = theme;
  const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text },
  refreshBtn: { width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: radius.md, background: colors.superficie2, color: colors.textSecondary, cursor: 'pointer' },
  section: { marginBottom: '2rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.85rem' },
  detail: { margin: '2px 0', fontSize: '0.8rem', color: colors.textSecondary },
};
  const { user } = useAuth();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState({ agotados: [], stockBajo: [] });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setAlerts({
        agotados: data.filter(p => p.stock === 0),
        stockBajo: data.filter(p => p.stock > 0 && p.stock <= p.stockMinimo),
      });
    } catch (err) { console.error(err); }
  };

  if (!user) return null;

  const hasAlerts = alerts.agotados.length > 0 || alerts.stockBajo.length > 0;

  return (
    <div>
      <div style={s.header}>
        <h1 style={s.title}>Alertas</h1>
        <button onClick={fetchProducts} style={s.refreshBtn} title="Actualizar"><FiRefreshCw size={15} /></button>
      </div>

      {!hasAlerts ? (
        <div style={glass.card}>
          <div style={{ textAlign: 'center', padding: '3rem', color: colors.exito }}>
            <FiAlertCircle size={28} />
            <h2 style={{ margin: '0.5rem 0 0', fontSize: '1.1rem' }}>¡Todo en orden!</h2>
            <p style={{ margin: '4px 0 0', fontSize: font.sizeSm, color: colors.textMuted }}>No hay productos agotados ni con stock bajo.</p>
          </div>
        </div>
      ) : (
        <>
          {alerts.agotados.length > 0 && (
            <div style={s.section}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.error, marginBottom: '0.75rem' }}>
                <FiAlertTriangle size={18} />
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Agotados ({alerts.agotados.length})</h2>
              </div>
              <div style={s.grid}>
                {alerts.agotados.map(p => (
                  <div key={p._id} style={{ ...glass.card, borderLeft: `3px solid ${colors.error}`, padding: '1rem 1.25rem' }}>
                    <h3 style={{ margin: '0 0 4px', fontSize: '0.9rem', color: colors.text }}>{p.name}</h3>
                    <p style={s.detail}><strong>SKU:</strong> {p.codigoSKU}</p>
                    <p style={s.detail}><strong>Stock:</strong> <span style={{ color: colors.error, fontWeight: 700 }}>0</span></p>
                    {p.ubicacion && <p style={s.detail}><strong>Ubicación:</strong> {p.ubicacion}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {alerts.stockBajo.length > 0 && (
            <div style={s.section}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.warning, marginBottom: '0.75rem' }}>
                <FiAlertCircle size={18} />
                <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Stock Bajo ({alerts.stockBajo.length})</h2>
              </div>
              <div style={s.grid}>
                {alerts.stockBajo.map(p => (
                  <div key={p._id} style={{ ...glass.card, borderLeft: `3px solid ${colors.warning}`, padding: '1rem 1.25rem' }}>
                    <h3 style={{ margin: '0 0 4px', fontSize: '0.9rem', color: colors.text }}>{p.name}</h3>
                    <p style={s.detail}><strong>SKU:</strong> {p.codigoSKU}</p>
                    <p style={s.detail}><strong>Stock:</strong> <span style={{ color: colors.warning, fontWeight: 700 }}>{p.stock}</span> / {p.stockMinimo} mínimo</p>
                    <p style={s.detail}><strong>Faltan:</strong> {p.stockMinimo - p.stock} unidades</p>
                    {p.ubicacion && <p style={s.detail}><strong>Ubicación:</strong> {p.ubicacion}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

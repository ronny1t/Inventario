import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';
import api from '../services/api';
import useStockAlerts from '../hooks/useStockAlerts';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
  FiPackage, FiAlertTriangle, FiXCircle, FiDollarSign, FiRefreshCw, FiShoppingCart,
  FiArrowUp, FiArrowDown, FiAlertCircle, FiX,
} from 'react-icons/fi';

const kpiMeta = (t) => [
  { label: 'Total Productos', key: 'total', icon: FiPackage },
  { label: 'Stock Bajo', key: 'lowStock', icon: FiAlertTriangle },
  { label: 'Agotados', key: 'outOfStock', icon: FiXCircle },
  { label: 'Valor Inventario', key: 'inventoryValue', icon: FiDollarSign, fmt: v => `$${(v || 0).toFixed(0)}` },
  { label: 'Mov. Hoy', key: 'movementsToday', icon: FiRefreshCw },
  { label: 'Ventas Hoy', key: 'salesToday', icon: FiShoppingCart, fmt: (v, s) => `${v} · $${(s?.salesAmount || 0).toFixed(0)}` },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, isDark } = theme;
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, lowStock: 0, outOfStock: 0, inventoryValue: 0, movementsToday: 0, salesToday: 0, salesAmount: 0, topProducts: [], stockDistribution: [], movementHistory: [] });
  const [business, setBusiness] = useState(null);
  const [recentMovements, setRecentMovements] = useState([]);
  const { alertCount, outOfStock, lowStock, bannerDismissed, dismissBanner } = useStockAlerts();

  const PIE_COLORS = [colors.exito, colors.warning, colors.error];

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [bRes, pRes, mRes, sRes] = await Promise.allSettled([
        api.get('/business'), api.get('/products'), api.get('/movements'), api.get('/sales'),
      ]);
      if (bRes.status === 'fulfilled') setBusiness(bRes.value.data);
      if (pRes.status === 'fulfilled') {
        const products = pRes.value.data;
        const total = products.length;
        const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.stockMinimo).length;
        const outOfStockCount = products.filter(p => p.stock === 0).length;
        const inventoryValue = products.reduce((sum, p) => sum + (p.stock * p.precioCosto), 0);
        setStats(s => ({ ...s, total, lowStock: lowStockCount, outOfStock: outOfStockCount, inventoryValue }));
        setStats(s => ({
          ...s,
          topProducts: [...products].sort((a, b) => b.stock - a.stock).slice(0, 5).map(p => ({ name: p.name.substring(0, 12), stock: p.stock })),
          stockDistribution: [
            { name: 'Normal', value: products.filter(p => p.stock > p.stockMinimo).length },
            { name: 'Bajo', value: products.filter(p => p.stock > 0 && p.stock <= p.stockMinimo).length },
            { name: 'Agotado', value: products.filter(p => p.stock === 0).length },
          ],
        }));
      }
      if (mRes.status === 'fulfilled') {
        const movements = mRes.value.data;
        const today = new Date(); today.setHours(0, 0, 0, 0);
        setStats(s => ({ ...s, movementsToday: movements.filter(m => new Date(m.fecha) >= today).length }));
        setRecentMovements(movements.slice(0, 8).map(m => ({ ...m, productoNombre: m.productoId?.name || 'Producto eliminado' })));
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(); d.setDate(d.getDate() - (6 - i));
          return { date: d.toLocaleDateString('es', { weekday: 'short', day: 'numeric' }), entradas: 0, salidas: 0 };
        });
        movements.slice(0, 100).forEach(m => {
          const idx = 6 - Math.floor((new Date() - new Date(m.fecha)) / (1000 * 60 * 60 * 24));
          if (idx >= 0 && idx < 7 && m.tipo === 'entrada') last7Days[idx].entradas += m.cantidad;
          else if (idx >= 0 && idx < 7 && m.tipo === 'salida') last7Days[idx].salidas += m.cantidad;
        });
        setStats(s => ({ ...s, movementHistory: last7Days }));
      }
      if (sRes.status === 'fulfilled') {
        const sales = sRes.value.data;
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const salesToday = sales.filter(s => new Date(s.createdAt) >= today);
        setStats(s => ({ ...s, salesToday: salesToday.length, salesAmount: salesToday.reduce((sum, sa) => sum + (sa.total || 0), 0) }));
      }
    } catch (err) { console.error(err); }
  };

  if (!user) return null;

  const themedFg = (alpha = 0.45) => isDark ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
  const themedBg = (alpha = 0.06) => isDark ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;

  return (
    <div style={{ transition: 'color 0.3s ease' }}>
      <style>{`@keyframes pulseAlert { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          {business && <p style={{ margin: 0, fontSize: '0.8rem', color: colors.textMuted }}>{business.name} · {user.name}</p>}
          {!business && <p style={{ margin: 0, fontSize: '0.85rem', color: colors.warning }}>No hay negocio registrado. <Link to="/register-business" style={{ color: colors.accent }}>Registrar ahora</Link></p>}
        </div>
        <button onClick={fetchData} style={{
          width: 36, height: 36, borderRadius: radius.md,
          border: `1px solid ${colors.borde}`,
          background: colors.superficie2, color: colors.textSecondary,
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }} title="Actualizar"><FiRefreshCw size={15} /></button>
      </div>

      {alertCount > 0 && !bannerDismissed && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
          padding: '0.75rem 1rem', marginBottom: '1.5rem',
          background: colors.errorLight,
          border: `1px solid ${colors.error}44`,
          borderRadius: radius.md,
          color: colors.error, fontSize: '0.85rem',
          backdropFilter: 'blur(12px)',
        }}>
          <FiAlertCircle size={16} style={{ animation: 'pulseAlert 1.5s ease-in-out infinite', flexShrink: 0 }} />
          <span style={{ flex: 1 }}>
            {outOfStock > 0 && <>{outOfStock} producto{outOfStock !== 1 ? 's' : ''} agotado{outOfStock !== 1 ? 's' : ''}</>}
            {outOfStock > 0 && lowStock > 0 && <> y </>}
            {lowStock > 0 && <>{lowStock} con stock bajo</>}
            . Necesitan atención.
          </span>
          <Link to="/alerts" style={{ color: colors.text, fontWeight: 600, textDecoration: 'none', fontSize: '0.8rem', flexShrink: 0 }}>Ir a Alertas →</Link>
          <button onClick={dismissBanner} style={{
            width: 28, height: 28, borderRadius: radius.sm, border: 'none',
            background: themedBg(0.06), color: themedFg(0.5),
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
          }}><FiX size={14} /></button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.85rem', marginBottom: '1.5rem' }}>
        {kpiMeta(theme).map((m, i) => {
          const cardS = theme.glass.card;
          return (
            <div key={i} style={cardS}>
              <div style={{ padding: '1.1rem 1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: colors.textMuted }}>{m.label}</span>
                  <m.icon size={14} style={{ opacity: 0.4, color: colors.textSecondary }} />
                </div>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, display: 'block', color: colors.text }}>
                  {m.fmt ? m.fmt(stats[m.key], stats) : stats[m.key]}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={theme.glass.card}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', fontWeight: 600, color: colors.text }}>Distribución de Stock</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={stats.stockDistribution} dataKey="value" cx="50%" cy="50%" outerRadius={70} innerRadius={35}>
                {stats.stockDistribution.map((_, i) => <Cell key={i} fill={[colors.exito, colors.warning, colors.error][i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: colors.superficie, border: `1px solid ${colors.borde}`, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8, fontSize: '0.75rem', color: colors.textSecondary }}>
            {stats.stockDistribution.map((d, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', display: 'inline-block', backgroundColor: [colors.exito, colors.warning, colors.error][i] }} />
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </div>
        <div style={theme.glass.card}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', fontWeight: 600, color: colors.text }}>Top Productos</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.topProducts} layout="vertical" margin={{ left: 20 }}>
              <XAxis type="number" tick={{ fill: colors.textMuted, fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fill: colors.textMuted, fontSize: 10 }} width={80} />
              <Tooltip contentStyle={{ background: colors.superficie, border: `1px solid ${colors.borde}`, borderRadius: 8 }} />
              <Bar dataKey="stock" fill={colors.accent} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ ...theme.glass.card, gridColumn: '1 / -1' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', fontWeight: 600, color: colors.text }}>Movimientos (7 días)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.movementHistory}>
              <XAxis dataKey="date" tick={{ fill: colors.textMuted, fontSize: 10 }} />
              <YAxis tick={{ fill: colors.textMuted, fontSize: 10 }} />
              <Tooltip contentStyle={{ background: colors.superficie, border: `1px solid ${colors.borde}`, borderRadius: 8 }} />
              <Bar dataKey="entradas" fill={colors.exito} name="Entradas" radius={[4, 4, 0, 0]} />
              <Bar dataKey="salidas" fill={colors.error} name="Salidas" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={theme.glass.card}>
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', fontWeight: 600, color: colors.text }}>Actividad Reciente</h3>
        {recentMovements.length > 0 ? (
          <div style={{ position: 'relative' }}>
            {recentMovements.map((m, i) => (
              <div key={m._id} style={{
                display: 'flex', gap: 12, paddingBottom: 12, position: 'relative',
                borderLeft: `2px solid ${colors.borde}`, paddingLeft: 20, marginLeft: 6,
              }}>
                <div style={{
                  position: 'absolute', left: -7, top: 4, width: 10, height: 10, borderRadius: '50%',
                  backgroundColor: i === 0 ? colors.accent : colors.borde,
                  border: `2px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: colors.text }}>{m.productoNombre}</span>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '2px 8px', borderRadius: radius.sm, fontSize: '0.7rem', fontWeight: 600,
                      background: m.tipo === 'entrada' ? colors.exitoLight : colors.errorLight,
                      color: m.tipo === 'entrada' ? colors.exito : colors.error,
                    }}>
                      {m.tipo === 'entrada' ? <FiArrowUp size={11} /> : <FiArrowDown size={11} />}
                      {m.cantidad} {m.tipo}
                    </span>
                  </div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: colors.textMuted, marginTop: 2 }}>
                    {m.nota || 'Sin nota'} · {new Date(m.fecha).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : <p style={{ textAlign: 'center', color: colors.textMuted, padding: '2rem 0' }}>No hay movimientos recientes</p>}
      </div>
    </div>
  );
}

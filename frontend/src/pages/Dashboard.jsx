import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const COLORS = ['#e94560', '#ffc107', '#4caf50', '#2196f3', '#9c27b0'];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState(null);
  const [stats, setStats] = useState({
    total: 0, lowStock: 0, outOfStock: 0,
    inventoryValue: 0, movementsToday: 0,
    salesToday: 0, salesAmount: 0,
    topProducts: [], stockDistribution: [], movementHistory: [],
  });
  const [recentMovements, setRecentMovements] = useState([]);
  const [alertBanner, setAlertBanner] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [bRes, pRes, mRes, sRes] = await Promise.allSettled([
        api.get('/business'),
        api.get('/products'),
        api.get('/movements'),
        api.get('/sales'),
      ]);

      if (bRes.status === 'fulfilled') setBusiness(bRes.value.data);

      if (pRes.status === 'fulfilled') {
        const products = pRes.value.data;
        const total = products.length;
        const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.stockMinimo).length;
        const outOfStock = products.filter(p => p.stock === 0).length;
        const inventoryValue = products.reduce((sum, p) => sum + (p.stock * p.precioCosto), 0);

        setStats(s => ({ ...s, total, lowStock, outOfStock, inventoryValue }));
        setAlertBanner(outOfStock > 0 || lowStock > 0);

        const topProducts = [...products]
          .sort((a, b) => b.stock - a.stock)
          .slice(0, 5)
          .map(p => ({ name: p.name.substring(0, 12), stock: p.stock }));

        const stockDist = [
          { name: 'Normal', value: products.filter(p => p.stock > p.stockMinimo).length },
          { name: 'Bajo', value: products.filter(p => p.stock > 0 && p.stock <= p.stockMinimo).length },
          { name: 'Agotado', value: products.filter(p => p.stock === 0).length },
        ];

        setStats(s => ({ ...s, topProducts, stockDistribution: stockDist }));
      }

      if (mRes.status === 'fulfilled') {
        const movements = mRes.value.data;
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const movementsToday = movements.filter(m => new Date(m.fecha) >= today).length;
        setStats(s => ({ ...s, movementsToday }));

        setRecentMovements(movements.slice(0, 5).map(m => ({
          ...m,
          productoNombre: m.productoId?.name || 'Producto eliminado',
        })));

        const last7Days = Array.from({length: 7}, (_, i) => {
          const d = new Date(); d.setDate(d.getDate() - (6 - i));
          const dStr = d.toLocaleDateString('es', { weekday: 'short', month: 'short', day: 'numeric' });
          return { date: dStr, entradas: 0, salidas: 0 };
        });

        movements.slice(0, 50).forEach(m => {
          const d = new Date(m.fecha);
          const idx = 6 - Math.floor((new Date() - d) / (1000*60*60*24));
          if (idx >= 0 && idx < 7 && m.tipo) {
            if (m.tipo === 'entrada') last7Days[idx].entradas += m.cantidad;
            else if (m.tipo === 'salida') last7Days[idx].salidas += m.cantidad;
          }
        });

        setStats(s => ({ ...s, movementHistory: last7Days }));
      }

      if (sRes.status === 'fulfilled') {
        const sales = sRes.value.data;
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const salesToday = sales.filter(s => new Date(s.createdAt) >= today);
        setStats(s => ({ ...s, salesToday: salesToday.length, salesAmount: salesToday.reduce((sum, sa) => sum + (sa.total || 0), 0) }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return null;

  const cards = [
    { label: 'Total Productos', value: stats.total, color: '#1a1a2e' },
    { label: 'Stock Bajo', value: stats.lowStock, color: '#ffc107' },
    { label: 'Agotados', value: stats.outOfStock, color: '#e94560' },
    { label: 'Valor Inventario', value: `$${stats.inventoryValue.toFixed(2)}`, color: '#4caf50' },
    { label: 'Mov. Hoy', value: stats.movementsToday, color: '#2196f3' },
    { label: 'Ventas Hoy', value: `${stats.salesToday} ($${stats.salesAmount.toFixed(2)})`, color: '#9c27b0' },
  ];

  return (
    <div>
      {alertBanner && (
        <div style={styles.alertBanner}>
          ⚠️ {stats.outOfStock} agotados y {stats.lowStock} con stock bajo.{' '}
          <a href="/alerts" style={{color:'#856404',textDecoration:'underline'}}>Ver alertas</a>
        </div>
      )}

      <h1>Dashboard</h1>
      {business && <p style={{color:'#666',marginTop:'-0.5rem',marginBottom:'1.5rem'}}>Negocio: <strong>{business.name}</strong> · Bienvenido, {user.name}</p>}
      {!business && (
        <p style={{color:'#e94560',marginBottom:'1rem'}}>
          No has registrado un negocio.{' '}
          <span onClick={() => navigate('/register-business')} style={{cursor:'pointer',textDecoration:'underline'}}>Registrar ahora</span>
        </p>
      )}

      <div style={styles.cards}>
        {cards.map((card, i) => (
          <div key={i} style={styles.card}>
            <p style={styles.cardLabel}>{card.label}</p>
            <p style={{...styles.cardValue, color: card.color}}>{card.value}</p>
          </div>
        ))}
      </div>

      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3>Stock Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={stats.stockDistribution} dataKey="value" cx="50%" cy="50%" outerRadius={70} label>
                {stats.stockDistribution.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartCard}>
          <h3>Top Productos (Stock)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.topProducts}>
              <XAxis dataKey="name" fontSize={10} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="stock" fill="#1a1a2e" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.chartCard}>
          <h3>Movimientos (7 días)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.movementHistory}>
              <XAxis dataKey="date" fontSize={10} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="entradas" fill="#4caf50" name="Entradas" />
              <Bar dataKey="salidas" fill="#e94560" name="Salidas" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={styles.recentSection}>
        <h3>Movimientos Recientes</h3>
        {recentMovements.length > 0 ? (
          <table style={styles.table}>
            <thead><tr><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Nota</th><th>Fecha</th></tr></thead>
            <tbody>
              {recentMovements.map(m => (
                <tr key={m._id}>
                  <td>{m.productoNombre}</td>
                  <td style={{textTransform:'capitalize',fontWeight:'bold',color: m.tipo === 'entrada' ? '#4caf50' : m.tipo === 'salida' ? '#e94560' : '#ffc107'}}>{m.tipo}</td>
                  <td style={{fontWeight:'bold',color: m.tipo === 'entrada' ? '#4caf50' : '#e94560'}}>{m.cantidad}</td>
                  <td>{m.nota || '-'}</td>
                  <td>{new Date(m.fecha).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p style={{textAlign:'center',color:'#666',padding:'1rem'}}>No hay movimientos recientes</p>}
      </div>
    </div>
  );
}

const styles = {
  alertBanner: {
    backgroundColor: '#fff3cd', border: '1px solid #ffeaa7', color: '#856404',
    padding: '0.75rem 1rem', borderRadius: 4, marginBottom: '1.5rem', fontSize: '0.95rem',
  },
  cards: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '1rem', marginBottom: '1.5rem',
  },
  card: {
    background: '#fff', borderRadius: 8, padding: '1.25rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', textAlign: 'center',
  },
  cardLabel: { margin: 0, fontSize: '0.85rem', color: '#666', marginBottom: 4 },
  cardValue: { margin: 0, fontSize: '1.5rem', fontWeight: 'bold' },
  chartsGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1rem', marginBottom: '1.5rem',
  },
  chartCard: {
    background: '#fff', borderRadius: 8, padding: '1.25rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  recentSection: {
    background: '#fff', borderRadius: 8, padding: '1.25rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  table: {
    width: '100%', borderCollapse: 'collapse', marginTop: '0.5rem',
  },
};
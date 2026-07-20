import { useState, useEffect } from 'react';
import api from '../services/api';
import { FiPlus, FiX, FiSave, FiTrash2 } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';

export default function Sales() {
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, glass, isDark } = theme;
  const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text },
  addBtn: { width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', background: colors.accent, color: '#fff', border: 'none', borderRadius: radius.md, cursor: 'pointer' },
  label: { display: 'block', marginBottom: '0.25rem', fontSize: '0.78rem', fontWeight: 600, color: colors.textSecondary },
  itemRow: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  removeBtn: { width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: radius.sm, background: colors.errorLight, color: colors.error, cursor: 'pointer', flexShrink: 0 },
  addItemBtn: { width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: radius.sm, background: colors.exitoLight, color: colors.exito, cursor: 'pointer' },
};
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [form, setForm] = useState({ customerName: '', paymentMethod: 'efectivo', items: [{ product: '', quantity: 1, price: 0 }] });

  useEffect(() => { fetchSales(); fetchProducts(); }, []);

  const fetchSales = async () => {
    try { const res = await api.get('/sales'); setSales(res.data); }
    catch { setMessage({ type: 'error', text: 'Error al cargar ventas' }); }
  };

  const fetchProducts = async () => {
    try { const res = await api.get('/products'); setProducts(res.data); }
    catch { /* ignore */ }
  };

  const addItem = () => setForm({ ...form, items: [...form.items, { product: '', quantity: 1, price: 0 }] });
  const removeItem = (index) => setForm({ ...form, items: form.items.filter((_, i) => i !== index) });
  const updateItem = (index, field, value) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };
    if (field === 'product') { const p = products.find(p => p._id === value); if (p) items[index].price = p.precio; }
    setForm({ ...form, items });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sales', form);
      setMessage({ type: 'success', text: 'Venta registrada' });
      setForm({ customerName: '', paymentMethod: 'efectivo', items: [{ product: '', quantity: 1, price: 0 }] });
      setShowForm(false); fetchSales();
    } catch (err) { setMessage({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  const totalVenta = (items) => items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const msgStyle = (t) => t === 'success' ? glass.badgeSuccess : t === 'info' ? glass.badgeInfo : glass.badgeError;

  return (
    <div>
      <style>{`select option { background: ${isDark ? '#1e2535' : '#fff'} !important; color: ${isDark ? '#f1f5f9' : '#0f172a'} !important; }`}</style>
      <div style={s.header}>
        <h1 style={s.title}>Ventas</h1>
        <button onClick={() => { setShowForm(!showForm); setMessage({ type: '', text: '' }); }} style={s.addBtn} title={showForm ? 'Cancelar' : 'Nueva Venta'}>
          {showForm ? <FiX size={16} /> : <FiPlus size={16} />}
        </button>
      </div>

      {message.text && <div style={{ ...glass.badge, ...msgStyle(message.type) }}>{message.text}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} style={glass.card}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: font.sizeLg, fontWeight: 600, color: colors.text }}>Nueva Venta</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
            <div><label style={s.label}>Cliente</label><input placeholder="Nombre" value={form.customerName} onChange={e => setForm({...form, customerName: e.target.value})} style={glass.input} /></div>
            <div><label style={s.label}>Método de pago</label>
              <select value={form.paymentMethod} onChange={e => setForm({...form, paymentMethod: e.target.value})} style={{ ...glass.input, color: colors.text, background: colors.superficie2 }}>
                <option value="efectivo" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Efectivo</option>
                <option value="tarjeta" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Tarjeta</option>
                <option value="transferencia" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Transferencia</option>
                <option value="otro" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Otro</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: colors.textSecondary }}>Productos</span>
            <button type="button" onClick={addItem} style={s.addItemBtn} title="Agregar"><FiPlus size={14} /></button>
          </div>

          {form.items.map((item, i) => (
            <div key={i} style={s.itemRow}>
              <select value={item.product} onChange={e => updateItem(i, 'product', e.target.value)} required style={{ ...glass.input, color: colors.text, background: colors.superficie2, flex: 2, margin: 0 }}>
                <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Seleccionar</option>
                {products.map(p => <option key={p._id} value={p._id} style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>{p.name} (${p.precio})</option>)}
              </select>
              <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value) || 1)} style={{ ...glass.input, width: 55, margin: 0, flex: 'none' }} />
              <input type="number" step="0.01" min="0" value={item.price} onChange={e => updateItem(i, 'price', parseFloat(e.target.value) || 0)} style={{ ...glass.input, width: 70, margin: 0, flex: 'none' }} />
              <button type="button" onClick={() => removeItem(i)} style={s.removeBtn} title="Eliminar"><FiTrash2 size={13} /></button>
            </div>
          ))}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
            <strong style={{ fontSize: '0.9rem', color: colors.text }}>Total: ${totalVenta(form.items).toFixed(2)}</strong>
            <button type="submit" style={glass.btnPrimary}><FiSave size={15} /> Registrar Venta</button>
          </div>
        </form>
      )}

      <div style={glass.tableWrap}>
        <table style={glass.table}>
          <thead><tr>
            <th style={glass.th}>Cliente</th>
            <th style={glass.th}>Productos</th>
            <th style={glass.th}>Total</th>
            <th style={glass.th}>Método</th>
            <th style={glass.th}>Fecha</th>
          </tr></thead>
          <tbody>
            {sales.map(s => (
              <tr key={s._id} style={glass.tr}>
                <td style={glass.td}><span style={{ fontWeight: 600 }}>{s.customerName || 'Consumidor final'}</span></td>
                <td style={glass.td}>{s.items?.length || 0} items</td>
                <td style={{ ...glass.td, fontWeight: 700, color: colors.exito }}>${s.total?.toFixed(2)}</td>
                <td style={{ ...glass.td, textTransform: 'capitalize' }}>{s.paymentMethod}</td>
                <td style={{ ...glass.td, color: colors.textMuted, fontSize: '0.78rem' }}>{new Date(s.createdAt).toLocaleString()}</td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: colors.textMuted }}>Sin ventas registradas</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

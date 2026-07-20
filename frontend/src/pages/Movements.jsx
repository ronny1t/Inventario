import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FiPlus, FiX, FiSave, FiFilter, FiArrowUp, FiArrowDown } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';

export default function Movements() {
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, glass, isDark } = theme;
  const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text },
  addBtn: { width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', background: colors.accent, color: '#fff', border: 'none', borderRadius: radius.md, cursor: 'pointer' },
  filters: { display: 'flex', gap: '0.6rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center', padding: '0.65rem 1rem', borderRadius: radius.md, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(12px)' },
  select: { padding: '0.4rem 0.6rem', border: '1px solid rgba(255,255,255,0.12)', borderRadius: radius.sm, fontSize: '0.78rem', outline: 'none', background: colors.superficie2, color: colors.text },
  label: { display: 'block', marginBottom: '0.25rem', fontSize: '0.78rem', fontWeight: 600, color: colors.textSecondary },
  fieldError: { color: colors.error, fontSize: '0.7rem', marginTop: 2, display: 'block' },
};
  const { user } = useAuth();
  const navigate = useNavigate();
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ productoId: '', tipo: 'entrada', cantidad: '', nota: '' });
  const [filters, setFilters] = useState({ productoId: '', tipo: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProducts(); fetchMovements(filters);
  }, [user]);

  const fetchProducts = async () => {
    try { const { data } = await api.get('/products'); setProducts(data); }
    catch (err) { console.error(err); }
  };

  const fetchMovements = async (params) => {
    try {
      const f = params || filters;
      const q = new URLSearchParams();
      if (f.productoId) q.append('productoId', f.productoId);
      if (f.tipo) q.append('tipo', f.tipo);
      const url = `/movements?${q.toString()}`;
      console.log('GET', url, 'filters:', JSON.stringify(f));
      const { data } = await api.get(url);
      console.log('movements received:', data?.length);
      setMovements(data || []);
    } catch (err) { console.error('fetchMovements error:', err); }
  };

  const handleChange = (e) => { const { name, value } = e.target; setForm({ ...form, [name]: value }); if (errors[name]) setErrors({ ...errors, [name]: '' }); };
  const handleFilterChange = (e) => { setFilters({ ...filters, [e.target.name]: e.target.value }); };

  const validateForm = () => {
    const e = {};
    if (!form.productoId) e.productoId = 'Seleccione un producto';
    if (form.cantidad !== '' && parseFloat(form.cantidad) < 0) e.cantidad = 'No puede ser negativa';
    return e;
  };

  const resetForm = () => { setForm({ productoId: '', tipo: 'entrada', cantidad: '', nota: '' }); setShowForm(false); setErrors({}); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateForm();
    if (Object.keys(v).length > 0) { setErrors(v); return; }
    try {
      const payload = { ...form, cantidad: Number(form.cantidad) };
      console.log('POST /movements', JSON.stringify(payload));
      await api.post('/movements', payload);
      setSubmitSuccess('Movimiento registrado');
      setSubmitError('');
      resetForm();
      fetchMovements({ ...filters });
    } catch (err) {
      console.error('POST error:', err);
      setSubmitError(err.response?.data?.message || 'Error al registrar');
      setSubmitSuccess('');
    }
  };

  useEffect(() => {
    if (!submitSuccess && !submitError) return;
    const t = setTimeout(() => { setSubmitSuccess(''); setSubmitError(''); }, 4000);
    return () => clearTimeout(t);
  }, [submitSuccess, submitError]);

  const badgeStyle = (t) => ({
    display: 'inline-flex', alignItems: 'center', gap: 4,
    padding: '2px 8px', borderRadius: radius.sm, fontSize: '0.7rem', fontWeight: 600,
    backgroundColor: t === 'entrada' ? colors.exitoLight : t === 'salida' ? colors.errorLight : colors.infoLight,
    color: t === 'entrada' ? colors.exito : t === 'salida' ? colors.error : colors.info,
  });

  useEffect(() => { fetchMovements(filters); }, [filters]);

  return (
    <div>
      <style>{`select option { background: ${isDark ? '#1e2535' : '#fff'} !important; color: ${isDark ? '#f1f5f9' : '#0f172a'} !important; }`}</style>
      <div style={s.header}>
        <h1 style={s.title}>Movimientos</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={s.addBtn} title={showForm ? 'Cancelar' : 'Nuevo Movimiento'}>
          {showForm ? <FiX size={16} /> : <FiPlus size={16} />}
        </button>
      </div>

      {submitError && <div style={{ ...glass.badge, ...glass.badgeError }}>{submitError}</div>}
      {submitSuccess && <div style={{ ...glass.badge, ...glass.badgeSuccess }}>{submitSuccess}</div>}

      <div style={s.filters}>
        <FiFilter size={13} color={colors.textMuted} />
        <select name="productoId" value={filters.productoId} onChange={handleFilterChange} style={{ ...s.select, color: colors.text, background: colors.superficie2 }}>
          <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Todos los productos</option>
          {products.map(p => <option key={p._id} value={p._id} style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>{p.name}</option>)}
        </select>
        <select name="tipo" value={filters.tipo} onChange={handleFilterChange} style={{ ...s.select, color: colors.text, background: colors.superficie2 }}>
          <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Todos los tipos</option>
          <option value="entrada" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Entrada</option>
          <option value="salida" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Salida</option>
          <option value="ajuste" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Ajuste</option>
        </select>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={glass.card}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: font.sizeLg, fontWeight: 600, color: colors.text }}>Nuevo Movimiento</h3>
          <div><label style={s.label}>Producto *</label>
            <select name="productoId" value={form.productoId} onChange={handleChange} required style={{ ...glass.input, color: colors.text, background: colors.superficie2 }}>
              <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Seleccionar</option>
              {products.map(p => <option key={p._id} value={p._id} style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>{p.name} ({p.codigoSKU})</option>)}
            </select>
            {errors.productoId && <span style={s.fieldError}>{errors.productoId}</span>}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
            <div><label style={s.label}>Tipo</label>
              <select name="tipo" value={form.tipo} onChange={handleChange} required style={{ ...glass.input, color: colors.text, background: colors.superficie2 }}>
                <option value="entrada" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Entrada</option>
                <option value="salida" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Salida</option>
                <option value="ajuste" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Ajuste</option>
              </select>
            </div>
            <div><label style={s.label}>Cantidad *</label>
              <input name="cantidad" type="number" value={form.cantidad} onChange={handleChange} required style={glass.input} />
              {errors.cantidad && <span style={s.fieldError}>{errors.cantidad}</span>}
            </div>
          </div>
          <div><label style={s.label}>Nota</label><input name="nota" value={form.nota} onChange={handleChange} style={glass.input} /></div>
          <button type="submit" style={glass.btnPrimary}><FiSave size={15} /> Registrar</button>
        </form>
      )}

      <div style={glass.tableWrap}>
        <table style={glass.table}>
          <thead><tr>
            <th style={glass.th}>Producto</th>
            <th style={glass.th}>Tipo</th>
            <th style={glass.th}>Cantidad</th>
            <th style={glass.th}>Nota</th>
            <th style={glass.th}>Fecha</th>
          </tr></thead>
          <tbody>
            {movements.map(m => (
              <tr key={m._id} style={glass.tr}>
                <td style={glass.td}><span style={{ fontWeight: 600 }}>{m.productoId?.name || 'Producto eliminado'}</span></td>
                <td style={glass.td}><span style={badgeStyle(m.tipo)}>{m.tipo === 'entrada' ? <FiArrowUp size={11} /> : m.tipo === 'salida' ? <FiArrowDown size={11} /> : null} {m.tipo}</span></td>
                <td style={{ ...glass.td, fontWeight: 700, color: m.tipo === 'entrada' ? colors.exito : m.tipo === 'salida' ? colors.error : colors.info }}>{m.cantidad}</td>
                <td style={glass.td}>{m.nota || '—'}</td>
                <td style={{ ...glass.td, color: colors.textMuted, fontSize: '0.78rem' }}>{new Date(m.fecha).toLocaleString()}</td>
              </tr>
            ))}
            {movements.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: colors.textMuted }}>No hay movimientos</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

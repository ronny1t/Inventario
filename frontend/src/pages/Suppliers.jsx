import { useState, useEffect } from 'react';
import api from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiSave, FiX } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';

export default function Suppliers() {
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, glass } = theme;
  const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text },
  addBtn: { width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', background: colors.accent, color: '#fff', border: 'none', borderRadius: radius.md, cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginBottom: '0.8rem' },
  label: { display: 'block', marginBottom: '0.25rem', fontSize: '0.78rem', fontWeight: 600, color: colors.textSecondary },
  actionBtn: { width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: radius.sm, background: colors.superficie2, color: colors.textSecondary, cursor: 'pointer' },
  actionBtnDanger: { width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: radius.sm, background: colors.errorLight, color: colors.error, cursor: 'pointer' },
};
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => { fetchSuppliers(); }, []);

  const fetchSuppliers = async () => {
    try { const res = await api.get('/suppliers'); setSuppliers(res.data); }
    catch { setMessage({ type: 'error', text: 'Error al cargar proveedores' }); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/suppliers/${editing}`, form); setMessage({ type: 'success', text: 'Proveedor actualizado' }); }
      else { await api.post('/suppliers', form); setMessage({ type: 'success', text: 'Proveedor creado' }); }
      resetForm(); fetchSuppliers();
    } catch (err) { setMessage({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  const handleEdit = (s) => { setForm({ name: s.name, phone: s.phone || '', email: s.email || '', address: s.address || '' }); setEditing(s._id); setShowForm(true); };
  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar proveedor?')) return;
    try { await api.delete(`/suppliers/${id}`); setMessage({ type: 'success', text: 'Eliminado' }); fetchSuppliers(); }
    catch { setMessage({ type: 'error', text: 'Error al eliminar' }); }
  };
  const resetForm = () => { setForm({ name: '', phone: '', email: '', address: '' }); setEditing(null); setShowForm(false); };

  const msgStyle = (t) => t === 'success' ? glass.badgeSuccess : glass.badgeError;

  return (
    <div>
      <div style={s.header}>
        <h1 style={s.title}>Proveedores</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={s.addBtn} title={showForm ? 'Cancelar' : 'Nuevo'}>
          {showForm ? <FiX size={16} /> : <FiPlus size={16} />}
        </button>
      </div>
      {message.text && <div style={{ ...glass.badge, ...msgStyle(message.type) }}>{message.text}</div>}
      {showForm && (
        <form onSubmit={handleSubmit} style={glass.card}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: font.sizeLg, fontWeight: 600, color: colors.text }}>{editing ? 'Editar' : 'Nuevo'} Proveedor</h3>
          <div style={s.grid}>
            <div><label style={s.label}>Nombre *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required style={glass.input} /></div>
            <div><label style={s.label}>Teléfono</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} style={glass.input} /></div>
            <div><label style={s.label}>Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={glass.input} /></div>
            <div><label style={s.label}>Dirección</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} style={glass.input} /></div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" style={glass.btnPrimary}><FiSave size={15} /> {editing ? 'Actualizar' : 'Crear'}</button>
            <button type="button" onClick={resetForm} style={glass.btnSecondary}><FiX size={15} /> Cancelar</button>
          </div>
        </form>
      )}
      <div style={glass.tableWrap}>
        <table style={glass.table}>
          <thead><tr>
            <th style={glass.th}>Nombre</th>
            <th style={glass.th}>Teléfono</th>
            <th style={glass.th}>Email</th>
            <th style={glass.th}>Dirección</th>
            <th style={{ ...glass.th, width: 80 }}>Acciones</th>
          </tr></thead>
          <tbody>
            {suppliers.map(s => (
              <tr key={s._id} style={glass.tr}>
                <td style={glass.td}><span style={{ fontWeight: 600 }}>{s.name}</span></td>
                <td style={glass.td}>{s.phone || '—'}</td>
                <td style={glass.td}>{s.email || '—'}</td>
                <td style={glass.td}>{s.address || '—'}</td>
                <td style={glass.td}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => handleEdit(s)} style={s.actionBtn} title="Editar"><FiEdit2 size={13} /></button>
                    <button onClick={() => handleDelete(s._id)} style={s.actionBtnDanger} title="Eliminar"><FiTrash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {suppliers.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: colors.textMuted }}>Sin proveedores</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

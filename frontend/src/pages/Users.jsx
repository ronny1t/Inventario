import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiX, FiSave, FiRefreshCw, FiShield, FiUser, FiStar } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';

export default function Users() {
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, glass } = theme;
  const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text },
  addBtn: { width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', background: colors.accent, color: '#fff', border: 'none', borderRadius: radius.md, cursor: 'pointer' },
  actionBtn: { width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: radius.md, background: colors.superficie2, color: colors.textSecondary, cursor: 'pointer' },
  label: { display: 'block', marginBottom: '0.25rem', fontSize: '0.78rem', fontWeight: 600, color: colors.textSecondary },
  toggleBtn: { width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: radius.sm, background: colors.superficie2, color: colors.textSecondary, cursor: 'pointer' },
};
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  useEffect(() => { if (user?.role === 'admin') fetchUsers(); }, [user]);

  const fetchUsers = async () => {
    try { const { data } = await api.get('/users'); setUsers(data); }
    catch (err) { setMessage({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/create', form);
      setMessage({ type: 'success', text: `Empleado ${form.name} creado` });
      setShowForm(false); setForm({ name: '', email: '', password: '' }); fetchUsers();
    } catch (err) { setMessage({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  const toggleRole = async (userId, currentRole, userName) => {
    const newRole = currentRole === 'admin' ? 'employee' : 'admin';
    if (!confirm(`¿Cambiar a ${userName} como ${newRole === 'admin' ? 'Administrador' : 'Empleado'}?`)) return;
    try { await api.put(`/users/${userId}/role`, { role: newRole }); setMessage({ type: 'success', text: `Rol de ${userName} actualizado` }); fetchUsers(); }
    catch (err) { setMessage({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  if (user?.role !== 'admin') return <div style={{ textAlign: 'center', padding: '3rem', color: colors.textMuted }}><h2>Solo administradores</h2></div>;

  const msgStyle = (t) => t === 'success' ? glass.badgeSuccess : glass.badgeError;

  return (
    <div>
      <div style={s.header}>
        <h1 style={s.title}>Usuarios</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchUsers} style={s.actionBtn} title="Actualizar"><FiRefreshCw size={15} /></button>
          <button onClick={() => { setShowForm(!showForm); setMessage({ type: '', text: '' }); }} style={s.addBtn} title={showForm ? 'Cancelar' : 'Nuevo Empleado'}>
            {showForm ? <FiX size={16} /> : <FiPlus size={16} />}
          </button>
        </div>
      </div>

      {message.text && <div style={{ ...glass.badge, ...msgStyle(message.type) }}>{message.text}</div>}

      {showForm && (
        <form onSubmit={createUser} style={glass.card}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: font.sizeLg, fontWeight: 600, color: colors.text }}>Nuevo Empleado</h3>
          <p style={{ margin: '-0.5rem 0 1rem', fontSize: '0.78rem', color: colors.textMuted }}>
            Se creará con rol <strong>Empleado</strong> vinculado a tu negocio.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
            <div><label style={s.label}>Nombre *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required style={glass.input} /></div>
            <div><label style={s.label}>Email *</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required style={glass.input} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label style={s.label}>Contraseña *</label><input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required style={glass.input} /></div>
          </div>
          <button type="submit" style={{ ...glass.btnPrimary, marginTop: 4 }}><FiSave size={15} /> Crear Empleado</button>
        </form>
      )}

      <div style={glass.tableWrap}>
        <table style={glass.table}>
          <thead><tr>
            <th style={glass.th}>Nombre</th>
            <th style={glass.th}>Email</th>
            <th style={glass.th}>Rol</th>
            <th style={{ ...glass.th, width: 80 }}>Acciones</th>
          </tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id} style={glass.tr}>
                <td style={glass.td}>
                  <span style={{ fontWeight: 600 }}>{u.name}</span>
                  {u._id === user._id && <span style={{ fontSize: '0.7rem', color: colors.textMuted, marginLeft: 6 }}>(tú)</span>}
                </td>
                <td style={glass.td}>{u.email}</td>
                <td style={glass.td}>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    backgroundColor: u.role === 'admin' ? colors.errorLight : colors.infoLight,
                    color: u.role === 'admin' ? colors.accent : colors.info,
                    padding: '2px 10px', borderRadius: radius.sm, fontSize: '0.75rem', fontWeight: 600,
                  }}>
                    {u.role === 'admin' ? <FiStar size={12} /> : <FiUser size={12} />}
                    {u.role === 'admin' ? 'Admin' : 'Empleado'}
                  </span>
                </td>
                <td style={glass.td}>
                  {u._id !== user._id && (
                    <button onClick={() => toggleRole(u._id, u.role, u.name)} style={s.toggleBtn} title="Cambiar rol">
                      <FiRefreshCw size={13} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: colors.textMuted }}>Sin usuarios</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

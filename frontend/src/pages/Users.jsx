import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Users() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });

  useEffect(() => { if (user?.role === 'admin') fetchUsers(); }, [user]);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error al cargar usuarios' });
    }
  };

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/create', form);
      setMessage({ type: 'success', text: `Usuario ${form.name} creado correctamente` });
      setShowForm(false);
      setForm({ name: '', email: '', password: '', role: 'user' });
      fetchUsers();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error al crear usuario' });
    }
  };

  const toggleRole = async (userId, currentRole, userName) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!confirm(`¿Cambiar a ${userName} como ${newRole === 'admin' ? 'Administrador' : 'Usuario'}?`)) return;
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      setMessage({ type: 'success', text: `Rol de ${userName} actualizado a ${newRole}` });
      fetchUsers();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error al cambiar rol' });
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
        <h2>Solo administradores pueden ver esta página</h2>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Usuarios del Negocio</h1>
        <button onClick={() => setShowForm(!showForm)} style={styles.btn}>
          {showForm ? 'Cancelar' : '+ Nuevo Usuario'}
        </button>
      </div>

      {message.text && (
        <div style={{
          ...styles.message,
          backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
          color: message.type === 'success' ? '#155724' : '#721c24',
        }}>
          {message.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={createUser} style={styles.form}>
          <h3>Crear Usuario</h3>
          <input placeholder="Nombre" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required style={styles.input} />
          <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required style={styles.input} />
          <input type="password" placeholder="Contraseña" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required style={styles.input} />
          <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} style={styles.input}>
            <option value="user">Usuario</option>
            <option value="admin">Administrador</option>
          </select>
          <button type="submit" style={styles.btn}>Crear Usuario</button>
        </form>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Rol</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td>{u.name} {u._id === user._id ? '(tú)' : ''}</td>
              <td>{u.email}</td>
              <td>
                <span style={{
                  backgroundColor: u.role === 'admin' ? '#d1ecf1' : '#e2e3e5',
                  color: u.role === 'admin' ? '#0c5460' : '#383d41',
                  padding: '2px 8px',
                  borderRadius: 3,
                  fontSize: '0.85rem',
                  textTransform: 'capitalize',
                }}>
                  {u.role === 'admin' ? 'Admin' : 'Usuario'}
                </span>
              </td>
              <td>
                {u._id !== user._id && (
                  <button onClick={() => toggleRole(u._id, u.role, u.name)} style={styles.btn}>
                    Cambiar a {u.role === 'admin' ? 'Usuario' : 'Admin'}
                  </button>
                )}
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '1rem' }}>Sin usuarios</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  message: { padding: '0.75rem', borderRadius: 4, marginBottom: '1rem', fontSize: '0.9rem' },
  form: {
    background: '#fff',
    padding: '1.5rem',
    borderRadius: 8,
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  input: { padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.95rem' },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  btn: {
    padding: '0.5rem 1rem',
    background: '#1a1a2e',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
};
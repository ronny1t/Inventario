import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
      if (res.offline) setMessage({ type: 'info', text: res.message });
    } catch { setMessage({ type: 'error', text: 'Error al cargar categorías' }); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        const res = await api.put(`/categories/${editing}`, form);
        setMessage({ type: 'success', text: res.offline ? res.message : 'Categoría actualizada' });
      } else {
        const res = await api.post('/categories', form);
        setMessage({ type: 'success', text: res.offline ? res.message : 'Categoría creada' });
      }
      resetForm();
      fetchCategories();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error al guardar' });
    }
  };

  const handleEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description || '' });
    setEditing(cat._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar categoría?')) return;
    try {
      await api.delete(`/categories/${id}`);
      setMessage({ type: 'success', text: 'Categoría eliminada' });
      fetchCategories();
    } catch { setMessage({ type: 'error', text: 'Error al eliminar' }); }
  };

  const resetForm = () => {
    setForm({ name: '', description: '' });
    setEditing(null);
    setShowForm(false);
  };

  return (
    <div>
      <div style={styles.header}>
        <h1>Categorías</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={styles.addBtn}>
          {showForm ? 'Cancelar' : 'Nueva Categoría'}
        </button>
      </div>

      {message.text && (
        <div style={{
          ...styles.message,
          backgroundColor: message.type === 'success' ? '#d4edda' : message.type === 'info' ? '#d1ecf1' : '#f8d7da',
          color: message.type === 'success' ? '#155724' : message.type === 'info' ? '#0c5460' : '#721c24',
        }}>
          {message.text}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <input name="name" placeholder="Nombre *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required style={styles.input} />
          <input name="description" placeholder="Descripción" value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={styles.input} />
          <button type="submit" style={styles.btn}>{editing ? 'Actualizar' : 'Crear'}</button>
        </form>
      )}

      <table style={styles.table}>
        <thead><tr><th>Nombre</th><th>Descripción</th><th>Acciones</th></tr></thead>
        <tbody>
          {categories.map(c => (
            <tr key={c._id}>
              <td>{c.name}</td>
              <td>{c.description || '-'}</td>
              <td>
                <button onClick={() => handleEdit(c)} style={styles.editBtn}>Editar</button>
                <button onClick={() => handleDelete(c._id)} style={styles.deleteBtn}>Eliminar</button>
              </td>
            </tr>
          ))}
          {categories.length === 0 && <tr><td colSpan={3} style={{textAlign:'center',padding:'1rem'}}>Sin categorías</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  addBtn: { padding: '0.5rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' },
  message: { padding: '0.75rem', borderRadius: 4, marginBottom: '1rem', fontSize: '0.9rem' },
  form: { background: '#fff', padding: '1.5rem', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column' },
  input: { marginBottom: '0.8rem', padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.9rem' },
  btn: { padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 8, overflow: 'hidden' },
  editBtn: { padding: '0.3rem 0.6rem', background: '#ffc107', color: '#000', border: 'none', borderRadius: 3, cursor: 'pointer', marginRight: '0.3rem' },
  deleteBtn: { padding: '0.3rem 0.6rem', background: '#e94560', color: '#fff', border: 'none', borderRadius: 3, cursor: 'pointer' },
};
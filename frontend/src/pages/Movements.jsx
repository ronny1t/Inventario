import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Movements() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // Not used for movements, but keeping for pattern
  const [form, setForm] = useState({ productoId: '', tipo: 'entrada', cantidad: '', nota: '' });
  const [filters, setFilters] = useState({ productoId: '', tipo: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProducts();
    fetchMovements();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      console.error(err);
      // Don't set submitError here as it's just fetching data
    }
  };

  const fetchMovements = async () => {
    try {
      const queryParams = new URLSearchParams();
      if (filters.productoId) queryParams.append('productoId', filters.productoId);
      if (filters.tipo) queryParams.append('tipo', filters.tipo);
      
      const { data } = await api.get(`/movements?${queryParams.toString()}`);
      setMovements(data);
    } catch (err) {
      console.error(err);
      // Don't set submitError here as it's just fetching data
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const newErrors = {};
    const { productoId, tipo, cantidad } = form;
    
    // Validate productoId is selected
    if (!productoId) {
      newErrors.productoId = 'Debe seleccionar un producto';
    }
    
    // Validate cantidad is not negative
    if (cantidad !== '' && parseFloat(cantidad) < 0) {
      newErrors.cantidad = 'La cantidad no puede ser negativa';
    }
    
    return newErrors;
  };

  const resetForm = () => {
    setForm({ productoId: '', tipo: 'entrada', cantidad: '', nota: '' });
    setEditing(null);
    setShowForm(false);
    setErrors({});
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Run client-side validation
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    try {
      await api.post('/movements', form);
      setSubmitSuccess('Movimiento registrado correctamente');
      setSubmitError('');
      resetForm();
      fetchMovements();
    } catch (err) {
      console.error(err);
      // Handle backend validation errors
      if (err.response && err.response.data) {
        // Assuming backend returns { message: 'Error message' } or { errors: { field: 'message' } }
        if (err.response.data.message) {
          setSubmitError(err.response.data.message);
        } else if (err.response.data.errors) {
          // Convert backend errors to our format
          const backendErrors = {};
          for (const [key, value] of Object.entries(err.response.data.errors)) {
            backendErrors[key] = Array.isArray(value) ? value[0] : value;
          }
          setErrors(backendErrors);
          setSubmitError('Por favor corrija los errores en el formulario');
        } else {
          setSubmitError('Error al registrar el movimiento');
        }
      } else {
        setSubmitError('Error de conexión con el servidor');
      }
      setSubmitSuccess('');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Movimientos de Inventario</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={styles.addBtn}>
          {showForm ? 'Cancelar' : 'Registrar Movimiento'}
        </button>
      </div>

      {/* Error messages */}
      {submitError && <div style={styles.error}>{submitError}</div>}
      {submitSuccess && <div style={styles.success}>{submitSuccess}</div>}

      {/* Filtros */}
      <div style={styles.filters}>
        <select name="productoId" value={filters.productoId} onChange={handleFilterChange} style={styles.select}>
          <option value="">Todos los productos</option>
          {products.map(p => (
            <option key={p._id} value={p._id}>{p.name} ({p.codigoSKU})</option>
          ))}
        </select>
        <select name="tipo" value={filters.tipo} onChange={handleFilterChange} style={styles.select}>
          <option value="">Todos los tipos</option>
          <option value="entrada">Entrada</option>
          <option value="salida">Salida</option>
          <option value="ajuste">Ajuste</option>
        </select>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <h3>Registrar Nuevo Movimiento</h3>
          
          <select 
            name="productoId" 
            value={form.productoId} 
            onChange={handleChange} 
            required 
            style={styles.input}
          >
            <option value="">Seleccione un producto</option>
            {products.map(p => (
              <option key={p._id} value={p._id}>{p.name} ({p.codigoSKU})</option>
            ))}
          </select>
          {errors.productoId && <div style={styles.fieldError}>{errors.productoId}</div>}
          
          <select 
            name="tipo" 
            value={form.tipo} 
            onChange={handleChange} 
            required 
            style={styles.input}
          >
            <option value="entrada">Entrada</option>
            <option value="salida">Salida</option>
            <option value="ajuste">Ajuste</option>
          </select>
          {errors.tipo && <div style={styles.fieldError}>{errors.tipo}</div>}
          
          <input 
            name="cantidad" 
            type="number" 
            placeholder="Cantidad *" 
            value={form.cantidad} 
            onChange={handleChange} 
            required 
            style={styles.input} 
          />
          {errors.cantidad && <div style={styles.fieldError}>{errors.cantidad}</div>}
          
          <input 
            name="nota" 
            placeholder="Nota (opcional)" 
            value={form.nota} 
            onChange={handleChange} 
            style={styles.input} 
          />
          {errors.nota && <div style={styles.fieldError}>{errors.nota}</div>}
          
          <button type="submit" style={styles.btn}>Registrar Movimiento</button>
        </form>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Tipo</th>
            <th>Cantidad</th>
            <th>Nota</th>
            <th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m._id}>
              <td>{m.productoId?.name || 'Producto eliminado'}</td>
              <td>
                <span style={{ 
                  backgroundColor: m.tipo === 'entrada' ? '#d4edda' : m.tipo === 'salida' ? '#f8d7da' : '#fff3cd',
                  color: m.tipo === 'entrada' ? '#155724' : m.tipo === 'salida' ? '#721c24' : '#856404',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  textTransform: 'capitalize'
                }}>
                  {m.tipo}
                </span>
              </td>
              <td style={{ 
                color: m.tipo === 'entrada' ? '#28a745' : m.tipo === 'salida' ? '#dc3545' : 'inherit',
                fontWeight: 'bold'
              }}>{m.cantidad}</td>
              <td>{m.nota || '-'}</td>
              <td>{new Date(m.fecha).toLocaleString()}</td>
            </tr>
          ))}
          {movements.length === 0 && (
            <tr><td colSpan={5} style={{ textAlign: 'center', padding: '1rem' }}>No hay movimientos registrados</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  container: { padding: '2rem', maxWidth: 1000, margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  error: { backgroundColor: '#f8d7da', border: '1px solid #f5c6cb', color: '#721c24', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' },
  success: { backgroundColor: '#d4edda', border: '1px solid #c3e6cb', color: '#155724', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem' },
  fieldError: { color: '#e94560', fontSize: '0.85rem', marginTop: '0.2rem' },
  filters: { 
    display: 'flex', 
    gap: '1rem', 
    marginBottom: '1.5rem', 
    flexWrap: 'wrap' 
  },
  select: { 
    padding: '0.5rem', 
    border: '1px solid #ccc', 
    borderRadius: 4, 
    fontSize: '0.9rem',
    minWidth: '150px'
  },
  addBtn: { padding: '0.5rem 1rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' },
  form: { background: '#fff', padding: '1.5rem', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column' },
  input: { marginBottom: '0.8rem', padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.9rem' },
  btn: { padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 8, overflow: 'hidden' },
};
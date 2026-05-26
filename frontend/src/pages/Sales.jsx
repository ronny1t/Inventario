import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    customerName: '',
    paymentMethod: 'efectivo',
    items: [{ product: '', quantity: 1, price: 0 }],
  });

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const res = await api.get('/sales');
      setSales(res.data);
      if (res.offline) setMessage({ type: 'info', text: res.message });
    } catch { setMessage({ type: 'error', text: 'Error al cargar ventas' }); }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch { /* ignore */ }
  };

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { product: '', quantity: 1, price: 0 }] });
  };

  const removeItem = (index) => {
    const items = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items });
  };

  const updateItem = (index, field, value) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };
    if (field === 'product') {
      const product = products.find(p => p._id === value);
      if (product) items[index].price = product.precio;
    }
    setForm({ ...form, items });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/sales', form);
      setMessage({ type: 'success', text: res.offline ? res.message : 'Venta registrada' });
      setForm({ customerName: '', paymentMethod: 'efectivo', items: [{ product: '', quantity: 1, price: 0 }] });
      setShowForm(false);
      fetchSales();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error al registrar venta' });
    }
  };

  const totalVenta = (items) => items.reduce((sum, i) => sum + (i.price * i.quantity), 0);

  return (
    <div>
      <div style={styles.header}>
        <h1>Ventas</h1>
        <button onClick={() => { setShowForm(!showForm); setMessage({ type: '', text: '' }); }} style={styles.addBtn}>
          {showForm ? 'Cancelar' : 'Nueva Venta'}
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
          <input name="customerName" placeholder="Nombre del cliente" value={form.customerName} onChange={e => setForm({...form, customerName: e.target.value})} style={styles.input} />
          <select value={form.paymentMethod} onChange={e => setForm({...form, paymentMethod: e.target.value})} style={styles.input}>
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="transferencia">Transferencia</option>
            <option value="otro">Otro</option>
          </select>

          <h3 style={{margin:'0.5rem 0'}}>Productos</h3>
          {form.items.map((item, i) => (
            <div key={i} style={styles.itemRow}>
              <select value={item.product} onChange={e => updateItem(i, 'product', e.target.value)} required style={{...styles.input, flex:2}}>
                <option value="">Seleccionar</option>
                {products.map(p => <option key={p._id} value={p._id}>{p.name} (${p.precio})</option>)}
              </select>
              <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value) || 1)} style={{...styles.input, flex:1}} />
              <input type="number" step="0.01" min="0" value={item.price} onChange={e => updateItem(i, 'price', parseFloat(e.target.value) || 0)} style={{...styles.input, flex:1}} />
              <button type="button" onClick={() => removeItem(i)} style={styles.removeBtn}>X</button>
            </div>
          ))}
          <button type="button" onClick={addItem} style={styles.addItemBtn}>+ Agregar producto</button>
          <p style={{fontWeight:'bold',margin:'0.5rem 0'}}>Total: ${totalVenta(form.items).toFixed(2)}</p>
          <button type="submit" style={styles.btn}>Registrar Venta</button>
        </form>
      )}

      <table style={styles.table}>
        <thead><tr><th>Cliente</th><th>Productos</th><th>Total</th><th>Método</th><th>Fecha</th></tr></thead>
        <tbody>
          {sales.map(s => (
            <tr key={s._id}>
              <td>{s.customerName || 'Consumidor final'}</td>
              <td>{s.items?.length || 0} items</td>
              <td>${s.total?.toFixed(2)}</td>
              <td style={{textTransform:'capitalize'}}>{s.paymentMethod}</td>
              <td>{new Date(s.createdAt).toLocaleString()}</td>
            </tr>
          ))}
          {sales.length === 0 && <tr><td colSpan={5} style={{textAlign:'center',padding:'1rem'}}>Sin ventas registradas</td></tr>}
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
  btn: { padding: '0.5rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', marginTop: '0.5rem' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: 8, overflow: 'hidden' },
  itemRow: { display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' },
  removeBtn: { padding: '0.3rem 0.6rem', background: '#e94560', color: '#fff', border: 'none', borderRadius: 3, cursor: 'pointer', fontSize: '0.85rem' },
  addItemBtn: { padding: '0.4rem', background: '#28a745', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', marginBottom: '0.5rem', fontSize: '0.9rem' },
};
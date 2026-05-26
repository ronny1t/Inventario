import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Products() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: '',
    codigoSKU: '',
    descripcion: '',
    price: '',
    precioCosto: '',
    stock: '',
    stockMinimo: '',
    category: '',
    proveedor: '',
    ubicacion: ''
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (form.price !== '' && parseFloat(form.price) < 0) {
      newErrors.price = 'El precio no puede ser negativo';
    }

    if (form.precioCosto !== '' && parseFloat(form.precioCosto) < 0) {
      newErrors.precioCosto =
        'El precio de costo no puede ser negativo';
    }

    if (form.stock !== '' && parseInt(form.stock) < 0) {
      newErrors.stock = 'El stock no puede ser negativo';
    }

    if (
      form.stockMinimo !== '' &&
      parseInt(form.stockMinimo) < 0
    ) {
      newErrors.stockMinimo =
        'El stock mínimo no puede ser negativo';
    }

    if (
      form.stock !== '' &&
      form.stockMinimo !== '' &&
      parseInt(form.stockMinimo) > parseInt(form.stock)
    ) {
      newErrors.stockMinimo =
        'El stock mínimo no puede ser mayor al stock actual';
    }

    return newErrors;
  };

  const resetForm = () => {
    setForm({
      name: '',
      codigoSKU: '',
      descripcion: '',
      price: '',
      precioCosto: '',
      stock: '',
      stockMinimo: '',
      category: '',
      proveedor: '',
      ubicacion: ''
    });

    setEditing(null);
    setShowForm(false);
    setErrors({});
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      if (editing) {
        await api.put(`/products/${editing}`, form);
      } else {
        await api.post('/products', form);
      }

      setSubmitSuccess('Producto guardado correctamente');
      setSubmitError('');

      resetForm();
      fetchProducts();
    } catch (err) {
      console.error(err);

      if (err.response && err.response.data) {
        if (err.response.data.message) {
          setSubmitError(err.response.data.message);
        } else {
          setSubmitError('Error al guardar el producto');
        }
      } else {
        setSubmitError('Error de conexión con el servidor');
      }

      setSubmitSuccess('');
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      codigoSKU: product.codigoSKU,
      descripcion: product.descripcion || '',
      price: product.precio,
      precioCosto: product.precioCosto,
      stock: product.stock,
      stockMinimo: product.stockMinimo,
      category: product.category || '',
      proveedor: product.proveedor || '',
      ubicacion: product.ubicacion || ''
    });

    setEditing(product._id);
    setShowForm(true);

    setErrors({});
    setSubmitError('');
    setSubmitSuccess('');
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar producto?')) return;

    try {
      await api.delete(`/products/${id}`);

      setSubmitSuccess('Producto eliminado correctamente');
      setSubmitError('');

      fetchProducts();
    } catch (err) {
      console.error(err);

      if (
        err.response &&
        err.response.data &&
        err.response.data.message
      ) {
        setSubmitError(err.response.data.message);
      } else {
        setSubmitError('Error al eliminar el producto');
      }

      setSubmitSuccess('');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Productos</h1>

        {user?.role === 'admin' && (
          <button
            onClick={() => {
              resetForm();
              setShowForm(!showForm);
            }}
            style={styles.addBtn}
          >
            {showForm ? 'Cancelar' : 'Nuevo Producto'}
          </button>
        )}
      </div>

      {submitError && (
        <div style={styles.error}>{submitError}</div>
      )}

      {submitSuccess && (
        <div style={styles.success}>{submitSuccess}</div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <h3>
            {editing ? 'Editar Producto' : 'Nuevo Producto'}
          </h3>

          <input
            name="name"
            placeholder="Nombre *"
            value={form.name}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {errors.name && (
            <div style={styles.fieldError}>
              {errors.name}
            </div>
          )}

          <input
            name="codigoSKU"
            placeholder="Código SKU *"
            value={form.codigoSKU}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {errors.codigoSKU && (
            <div style={styles.fieldError}>
              {errors.codigoSKU}
            </div>
          )}

          <input
            name="descripcion"
            placeholder="Descripción"
            value={form.descripcion}
            onChange={handleChange}
            style={styles.input}
          />

          <input
            name="price"
            type="number"
            step="0.01"
            placeholder="Precio de venta *"
            value={form.price}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {errors.price && (
            <div style={styles.fieldError}>
              {errors.price}
            </div>
          )}

          <input
            name="precioCosto"
            type="number"
            step="0.01"
            placeholder="Precio de costo *"
            value={form.precioCosto}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {errors.precioCosto && (
            <div style={styles.fieldError}>
              {errors.precioCosto}
            </div>
          )}

          <input
            name="stock"
            type="number"
            placeholder="Stock *"
            value={form.stock}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {errors.stock && (
            <div style={styles.fieldError}>
              {errors.stock}
            </div>
          )}

          <input
            name="stockMinimo"
            type="number"
            placeholder="Stock mínimo *"
            value={form.stockMinimo}
            onChange={handleChange}
            required
            style={styles.input}
          />
          {errors.stockMinimo && (
            <div style={styles.fieldError}>
              {errors.stockMinimo}
            </div>
          )}

          <input
            name="category"
            placeholder="Categoría"
            value={form.category}
            onChange={handleChange}
            style={styles.input}
          />

          <input
            name="proveedor"
            placeholder="Proveedor"
            value={form.proveedor}
            onChange={handleChange}
            style={styles.input}
          />

          <input
            name="ubicacion"
            placeholder="Ubicación"
            value={form.ubicacion}
            onChange={handleChange}
            style={styles.input}
          />

          <button type="submit" style={styles.btn}>
            {editing ? 'Actualizar' : 'Crear'}
          </button>
        </form>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Código SKU</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td>{p.name}</td>
              <td>{p.codigoSKU}</td>
              <td>{p.category || '-'}</td>
              <td>${p.precio?.toFixed(2)}</td>

              <td
                style={{
                  color:
                    p.stock <= p.stockMinimo && p.stock > 0
                      ? '#e94560'
                      : p.stock === 0
                      ? '#ff0000'
                      : 'inherit'
                }}
              >
                {p.stock}
              </td>

              <td>
                {user?.role === 'admin' ? (
                  <>
                    <button onClick={() => handleEdit(p)} style={styles.editBtn}>Editar</button>
                    <button onClick={() => handleDelete(p._id)} style={styles.deleteBtn}>Eliminar</button>
                  </>
                ) : (
                  <span style={{ color: '#999', fontSize: '0.85rem' }}>Solo lectura</span>
                )}
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td
                colSpan={6}
                style={{
                  textAlign: 'center',
                  padding: '1rem'
                }}
              >
                No hay productos registrados
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  container: {
    padding: '2rem',
    maxWidth: 900,
    margin: '0 auto'
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem'
  },

  addBtn: {
    padding: '0.5rem 1rem',
    background: '#1a1a2e',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer'
  },

  form: {
    background: '#fff',
    padding: '1.5rem',
    borderRadius: 8,
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '1.5rem',
    display: 'flex',
    flexDirection: 'column'
  },

  input: {
    marginBottom: '0.8rem',
    padding: '0.5rem',
    border: '1px solid #ccc',
    borderRadius: 4,
    fontSize: '0.9rem'
  },

  btn: {
    padding: '0.5rem',
    background: '#1a1a2e',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer'
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#fff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    borderRadius: 8,
    overflow: 'hidden'
  },

  editBtn: {
    padding: '0.3rem 0.6rem',
    background: '#ffc107',
    color: '#000',
    border: 'none',
    borderRadius: 3,
    cursor: 'pointer',
    marginRight: '0.3rem'
  },

  deleteBtn: {
    padding: '0.3rem 0.6rem',
    background: '#e94560',
    color: '#fff',
    border: 'none',
    borderRadius: 3,
    cursor: 'pointer'
  },

  error: {
    backgroundColor: '#f8d7da',
    border: '1px solid #f5c6cb',
    color: '#721c24',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem'
  },

  success: {
    backgroundColor: '#d4edda',
    border: '1px solid #c3e6cb',
    color: '#155724',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem'
  },

  fieldError: {
    color: '#e94560',
    fontSize: '0.85rem',
    marginTop: '0.2rem'
  }
};
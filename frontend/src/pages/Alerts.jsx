import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Alerts() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [alerts, setAlerts] = useState({ agotados: [], stockBajo: [] });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProducts();
  }, [user]);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
      
      // Calcular alertas
      const agotados = data.filter(p => p.stock === 0);
      const stockBajo = data.filter(p => p.stock > 0 && p.stock <= p.stockMinimo);
      
      setAlerts({ agotados, stockBajo });
    } catch (err) {
      console.error(err);
    }
  };

  const handleReponer = (producto) => {
    // Esto debería navegar a movimientos con el producto pre-seleccionado
    // Por ahora, mostraremos una alerta simples
    alert(`Vaya a registrar un movimiento de entrada para: ${producto.name}`);
  };

  if (!user) return null;

  return (
    <div style={styles.container}>
      <h1>Alertas de Inventario</h1>
      
      {alerts.agotados.length === 0 && alerts.stockBajo.length === 0 ? (
        <div style={styles.success}>
          <h2>¡Todo en orden!</h2>
          <p>No hay productos agotados ni con stock bajo.</p>
        </div>
      ) : (
        <>
          {alerts.agotados.length > 0 && (
            <div style={styles.section}>
              <h2>Productos Agotados ({alerts.agotados.length})</h2>
              <p style={styles.label}>Stock igual a 0</p>
              <div style={styles.alertsGrid}>
                {alerts.agotados.map(producto => (
                  <div key={producto._id} style={styles.alertCard}>
                    <div>
                      <h3>{producto.name}</h3>
                      <p><strong>SKU:</strong> {producto.codigoSKU}</p>
                      <p><strong>Stock actual:</strong> 0</p>
                      {producto.ubicacion && <p><strong>Ubicación:</strong> {producto.ubicacion}</p>}
                    </div>
                    <button 
                      onClick={() => handleReponer(producto)}
                      style={styles.reponerBtn}
                    >
                      Reponer
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {alerts.stockBajo.length > 0 && (
            <div style={styles.section}>
              <h2>Stock Bajo ({alerts.stockBajo.length})</h2>
              <p style={styles.label}>Stock menor o igual al mínimo</p>
              <div style={styles.alertsGrid}>
                {alerts.stockBajo.map(producto => (
                  <div key={producto._id} style={styles.alertCard}>
                    <div>
                      <h3>{producto.name}</h3>
                      <p><strong>SKU:</strong> {producto.codigoSKU}</p>
                      <p><strong>Stock actual:</strong> {producto.stock}</p>
                      <p><strong>Stock mínimo:</strong> {producto.stockMinimo}</p>
                      <p><strong>Faltan:</strong> {producto.stockMinimo - producto.stock} unidades</p>
                      {producto.ubicacion && <p><strong>Ubicación:</strong> {producto.ubicacion}</p>}
                    </div>
                    <button 
                      onClick={() => handleReponer(producto)}
                      style={styles.reponerBtn}
                    >
                      Reponer
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  container: { padding: '2rem', maxWidth: 1200, margin: '0 auto' },
  success: { 
    textAlign: 'center', 
    padding: '3rem', 
    backgroundColor: '#d4edda', 
    border: '1px solid #c3e6cb', 
    color: '#155724', 
    borderRadius: '4px' 
  },
  section: { marginBottom: '2rem' },
  label: { 
    display: 'block', 
    marginBottom: '0.5rem', 
    fontSize: '0.9rem', 
    color: '#666' 
  },
  alertsGrid: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
    gap: '1rem' 
  },
  alertCard: { 
    backgroundColor: '#fff', 
    border: '1px solid #ddd', 
    borderRadius: '4px', 
    padding: '1rem', 
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
  },
  reponerBtn: { 
    marginTop: '1rem', 
    padding: '0.5rem 1rem', 
    background: '#1a1a2e', 
    color: '#fff', 
    border: 'none', 
    borderRadius: '4px', 
    cursor: 'pointer' 
  }
};
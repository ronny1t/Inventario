import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';

export default function Simulation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({ incrementoDemanda: 0, diasRetraso: 0, cantidadReponer: 0 });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/products').then(r => setProducts(r.data)).catch(() => {});
  }, [user]);

  const runSimulation = async () => {
    if (!selectedProduct) return;
    setLoading(true);
    try {
      const { data } = await api.post('/simulate', {
        productoId: selectedProduct, ...params,
      });
      setResult(data);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Simulación de Inventario</h1>

      <div style={styles.formBox}>
        <div style={styles.row}>
          <label>Producto:</label>
          <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} style={styles.select}>
            <option value="">Seleccionar</option>
            {products.map(p => <option key={p._id} value={p._id}>{p.name} ({p.codigoSKU})</option>)}
          </select>
        </div>
        <div style={styles.row}>
          <label>Incremento demanda (%):</label>
          <input type="range" min="-50" max="100" value={params.incrementoDemanda} onChange={e => setParams({...params, incrementoDemanda: +e.target.value})} style={styles.range} />
          <span>{params.incrementoDemanda}%</span>
        </div>
        <div style={styles.row}>
          <label>Retraso proveedor (días):</label>
          <input type="range" min="0" max="30" value={params.diasRetraso} onChange={e => setParams({...params, diasRetraso: +e.target.value})} style={styles.range} />
          <span>{params.diasRetraso}d</span>
        </div>
        <div style={styles.row}>
          <label>Cantidad a reponer:</label>
          <input type="number" min="0" value={params.cantidadReponer} onChange={e => setParams({...params, cantidadReponer: +e.target.value})} style={styles.smallInput} />
        </div>
        <button onClick={runSimulation} disabled={loading || !selectedProduct} style={loading ? styles.btnDisabled : styles.btn}>
          {loading ? 'Simulando...' : '► Simular'}
        </button>
      </div>

      {result && (
        <div style={styles.resultBox}>
          <div style={styles.recommendation}>
            {result.recomendacion.texto}
          </div>

          <div style={styles.chartsGrid}>
            <div style={styles.chartCard}>
              <h3>Monte Carlo</h3>
              <p style={{fontSize:'0.85rem',color:'#666',marginBottom:'0.5rem'}}>Probabilidad de agotamiento por día</p>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={result.montecarlo?.probabilidadesPorDia || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="dia" fontSize={11} />
                  <YAxis unit="%" domain={[0, 100]} />
                  <Tooltip formatter={(v) => `${v.toFixed(1)}%`} />
                  <Line type="monotone" dataKey="probabilidad" stroke="#e94560" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={styles.chartCard}>
              <h3>Cadenas de Markov</h3>
              <p style={{fontSize:'0.85rem',color:'#666',marginBottom:'0.5rem'}}>Probabilidad de estados por día</p>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={result.markov?.probabilidadesPorDia || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="dia" fontSize={11} />
                  <YAxis unit="%" domain={[0, 100]} />
                  <Tooltip formatter={(v) => `${v.toFixed(1)}%`} />
                  <Legend />
                  <Line type="monotone" dataKey="normal" stroke="#4caf50" strokeWidth={2} dot={false} name="Normal" />
                  <Line type="monotone" dataKey="bajo" stroke="#ffc107" strokeWidth={2} dot={false} name="Bajo" />
                  <Line type="monotone" dataKey="agotado" stroke="#e94560" strokeWidth={2} dot={false} name="Agotado" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {result.markov?.matrizTransicion && (
            <div style={styles.matrixBox}>
              <h3>Matriz de Transición (Markov)</h3>
              <table style={styles.matrixTable}>
                <thead><tr><th></th><th>Normal</th><th>Bajo</th><th>Agotado</th></tr></thead>
                <tbody>
                  {['Normal','Bajo','Agotado'].map((name, i) => (
                    <tr key={i}>
                      <th>{name}</th>
                      {(result.markov.matrizTransicion[i] || []).map((v, j) => (
                        <td key={j}>{(v * 100).toFixed(1)}%</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  formBox: {
    background: '#fff', borderRadius: 8, padding: '1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem',
  },
  row: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' },
  select: { flex: 1, padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.9rem' },
  range: { flex: 1 },
  smallInput: { width: 100, padding: '0.5rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '0.9rem' },
  btn: { padding: '0.6rem 2rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '1rem', marginTop: '0.5rem' },
  btnDisabled: { padding: '0.6rem 2rem', background: '#ccc', color: '#666', border: 'none', borderRadius: 4, cursor: 'not-allowed', fontSize: '1rem', marginTop: '0.5rem' },
  resultBox: { background: '#fff', borderRadius: 8, padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  recommendation: { background: '#d1ecf1', border: '1px solid #bee5eb', color: '#0c5460', padding: '1rem', borderRadius: 4, marginBottom: '1.5rem', fontSize: '1rem' },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1rem', marginBottom: '1.5rem' },
  chartCard: { background: '#f8f9fa', borderRadius: 8, padding: '1rem' },
  matrixBox: { marginTop: '1rem' },
  matrixTable: { width: '100%', borderCollapse: 'collapse', textAlign: 'center' },
};
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { FiPlay, FiTrendingUp, FiPackage, FiCalendar, FiDroplet, FiBarChart2, FiBox, FiInfo, FiFileText, FiClock, FiTrash2, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';

const MONTE_CARLO_HEADER = [['Día', 'Probabilidad de Agotamiento (%)']];
const MATRIX_STATES = ['Normal', 'Bajo', 'Agotado'];

function formatDate(d) {
  return new Date(d).toLocaleDateString('es', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Simulation() {
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, glass, isDark } = theme;
  const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text },
  badge: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: radius.sm, background: colors.errorLight, color: colors.accent, fontSize: '0.7rem', fontWeight: 600 },
  grid: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  cardTitle: { margin: '0 0 1rem', fontSize: '0.9rem', fontWeight: 600, color: colors.text, display: 'flex', alignItems: 'center', gap: 8 },
  field: { marginBottom: '1.1rem' },
  label: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 600, color: colors.textSecondary, marginBottom: 6 },
  sliderRow: { position: 'relative' },
  sliderVal: { display: 'inline-block', background: 'rgba(255,255,255,0.1)', color: colors.text, padding: '1px 8px', borderRadius: radius.sm, fontSize: '0.7rem', fontWeight: 600, marginBottom: 4 },
  range: { width: '100%', accentColor: colors.accent, cursor: 'pointer' },
  sliderLabels: { display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: colors.textMuted, marginTop: 1 },
  results: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  recCard: { display: 'flex', alignItems: 'flex-start', gap: 12, padding: '1rem', borderRadius: radius.md, background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)', color: colors.info },
  recIcon: { width: 34, height: 34, borderRadius: radius.sm, flexShrink: 0, background: 'rgba(37,99,235,0.15)', color: colors.info, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' },
  chartTitle: { margin: '0 0 0.25rem', fontSize: '0.85rem', fontWeight: 600, color: colors.text },
  chartSub: { margin: '0 0 0.75rem', fontSize: '0.72rem', color: colors.textMuted },
  matrixTable: { width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' },
  matrixTh: { padding: '0.5rem', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', color: colors.textSecondary, fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase' },
  matrixTd: { padding: '0.5rem', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', color: colors.textSecondary },
  pdfBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', border: 'none', borderRadius: radius.sm, background: colors.accent, color: '#fff', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' },
  historyItem: { display: 'flex', gap: 8, alignItems: 'flex-start', padding: '10px 12px', borderRadius: radius.md, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' },
  histBtn: { display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', border: '1px solid rgba(255,255,255,0.12)', borderRadius: radius.sm, background: 'transparent', color: colors.info, fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' },
};
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({ incrementoDemanda: 0, diasRetraso: 0, cantidadReponer: 0 });
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/products').then(r => setProducts(r.data)).catch(() => {});
    fetchHistory();
  }, [user]);

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/simulate/history');
      setHistory(data || []);
    } catch {}
  };

  const runSimulation = async () => {
    if (!selectedProduct) return;
    setLoading(true);
    try {
      const { data } = await api.post('/simulate', { productoId: selectedProduct, ...params });
      setResult(data);
      fetchHistory();
    } catch { setResult(null); }
    finally { setLoading(false); }
  };

  const loadParams = (sim) => {
    setSelectedProduct(sim.productoId?._id || sim.productoId);
    setParams({
      incrementoDemanda: sim.parametros?.incrementoDemanda || 0,
      diasRetraso: sim.parametros?.diasRetraso || 0,
      cantidadReponer: sim.parametros?.cantidadReponer || 0,
    });
  };

  const deleteHistory = async (id) => {
    try {
      await api.delete(`/simulate/${id}`);
      setHistory(prev => prev.filter(h => h._id !== id));
    } catch {}
  };

  const exportPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    await import('jspdf-autotable');
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageW = 190;
    const margin = 10;
    let y = margin;

    try {
      const biz = await api.get('/business');
      const bizName = biz.data?.name || 'Mi Negocio';
      doc.setFontSize(18);
      doc.setTextColor(233, 69, 96);
      doc.text(bizName, margin, y);
      y += 8;
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Producto: ${result.producto.name} (${result.producto.codigoSKU})`, margin, y);
      y += 5;
      doc.text(`Generado: ${new Date().toLocaleDateString('es', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, margin, y);
      y += 5;
      doc.text(`Parámetros: Demanda ${result.parametros.incrementoDemanda}% · Retraso ${result.parametros.diasRetraso}d · Reponer ${result.parametros.cantidadReponer}`, margin, y);
      y += 10;

      doc.setFontSize(14);
      doc.setTextColor(40);
      doc.text('Monte Carlo — Probabilidad de Agotamiento por Día', margin, y);
      y += 6;
      const mcData = (result.montecarlo?.probabilidadesPorDia || []).map(d => [
        d.dia.toString(),
        { content: d.probabilidad.toFixed(1), styles: { textColor: d.probabilidad > 60 ? [233, 69, 96] : d.probabilidad > 30 ? [255, 193, 7] : [100, 100, 100] } },
      ]);
      doc.autoTable({
        startY: y, head: MONTE_CARLO_HEADER, body: mcData,
        headStyles: { fillColor: [30, 30, 50], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 8, textColor: [60, 60, 60] },
        alternateRowStyles: { fillColor: [245, 245, 250] },
        columnStyles: { 0: { halign: 'center' }, 1: { halign: 'center' } },
        margin: { left: margin, right: margin },
      });
      y = doc.lastAutoTable.finalY + 10;

      if (y > 250) { doc.addPage(); y = margin; }
      doc.setFontSize(14);
      doc.setTextColor(40);
      doc.text('Cadenas de Markov — Matriz de Transición', margin, y);
      y += 6;
      const matrixBody = MATRIX_STATES.map((name, i) => [
        name,
        ...(result.markov?.matrizTransicion[i] || []).map(v => `${(v * 100).toFixed(1)}%`),
      ]);
      doc.autoTable({
        startY: y, head: [['', 'Normal', 'Bajo', 'Agotado']], body: matrixBody,
        headStyles: { fillColor: [30, 30, 50], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
        bodyStyles: { fontSize: 8, textColor: [60, 60, 60] },
        alternateRowStyles: { fillColor: [245, 245, 250] },
        columnStyles: { 0: { fontStyle: 'bold' } },
        margin: { left: margin, right: margin },
      });
      y = doc.lastAutoTable.finalY + 10;

      if (y > 250) { doc.addPage(); y = margin; }
      doc.setFontSize(14);
      doc.setTextColor(40);
      doc.text('Recomendación', margin, y);
      y += 8;
      doc.setDrawColor(37, 99, 235);
      doc.setFillColor(235, 240, 255);
      doc.roundedRect(margin, y, pageW, 20, 3, 3, 'FD');
      doc.setFontSize(10);
      doc.setTextColor(37, 99, 235);
      const recLines = doc.splitTextToSize(result.recomendacion.texto, pageW - 6);
      doc.text(recLines, margin + 3, y + 5);
      y += 28;

      if (y > 270) { doc.addPage(); y = margin; }
      doc.setFontSize(8);
      doc.setTextColor(180);
      doc.text('Inventario — Sistema de Gestión', margin, 285);
      doc.text(`Página 1`, pageW + margin, 285, { align: 'right' });

      doc.save(`simulacion_${result.producto.name.replace(/\s+/g, '_')}.pdf`);
    } catch {}
  };

  if (!user) return null;

  const product = products.find(p => p._id === selectedProduct);

  return (
    <div>
      <style>{`select option { background: ${isDark ? '#1e2535' : '#fff'} !important; color: ${isDark ? '#f1f5f9' : '#0f172a'} !important; }`}</style>
      <div style={s.header}>
        <h1 style={s.title}>Simulación</h1>
        <span style={s.badge}><FiTrendingUp size={13} /> Monte Carlo + Markov</span>
      </div>

      <div style={s.grid}>
        <div style={glass.card}>
          <h3 style={s.cardTitle}><FiBarChart2 size={15} /> Parámetros</h3>
          <div style={s.field}>
            <label style={s.label}><FiBox size={13} /> Producto</label>
            <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} style={{ ...glass.input, color: colors.text, background: colors.superficie2 }}>
              <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Seleccionar producto</option>
              {products.map(p => <option key={p._id} value={p._id} style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>{p.name} ({p.codigoSKU})</option>)}
            </select>
            {product && <span style={{ fontSize: '0.7rem', color: colors.textMuted, marginTop: 4, display: 'block' }}>Stock: {product.stock} · Mínimo: {product.stockMinimo}</span>}
          </div>
          <div style={s.field}>
            <label style={s.label}><FiTrendingUp size={13} /> Incremento demanda</label>
            <div style={s.sliderRow}>
              <span style={s.sliderVal}>{params.incrementoDemanda}%</span>
              <input type="range" min="-50" max="100" value={params.incrementoDemanda} onChange={e => setParams(p => ({ ...p, incrementoDemanda: +e.target.value }))} style={s.range} />
              <div style={s.sliderLabels}><span>-50%</span><span>+100%</span></div>
            </div>
          </div>
          <div style={s.field}>
            <label style={s.label}><FiCalendar size={13} /> Retraso proveedor</label>
            <div style={s.sliderRow}>
              <span style={s.sliderVal}>{params.diasRetraso}d</span>
              <input type="range" min="0" max="30" value={params.diasRetraso} onChange={e => setParams(p => ({ ...p, diasRetraso: +e.target.value }))} style={s.range} />
              <div style={s.sliderLabels}><span>0d</span><span>30d</span></div>
            </div>
          </div>
          <div style={s.field}>
            <label style={s.label}><FiDroplet size={13} /> Cantidad a reponer</label>
            <input type="number" min="0" value={params.cantidadReponer} onChange={e => setParams(p => ({ ...p, cantidadReponer: +e.target.value }))} style={glass.input} />
          </div>
          <button onClick={runSimulation} disabled={loading || !selectedProduct} style={loading ? glass.btnSecondary : glass.btnPrimary}>
            {loading ? 'Simulando…' : <><FiPlay size={15} /> Ejecutar</>}
          </button>
        </div>

        {result && (
          <div style={s.results}>
            <div style={{ display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'flex-end' }}>
              <button onClick={exportPDF} style={s.pdfBtn}><FiFileText size={14} /> Exportar PDF</button>
            </div>
            <div style={s.recCard}>
              <div style={s.recIcon}><FiInfo size={18} /></div>
              <div><strong style={{ color: colors.text }}>Recomendación:</strong><p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: colors.textSecondary }}>{result.recomendacion.texto}</p></div>
            </div>
            <div style={s.chartsGrid}>
              <div style={glass.card}>
                <h4 style={s.chartTitle}>Monte Carlo</h4>
                <p style={s.chartSub}>Probabilidad de agotamiento por día</p>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={result.montecarlo?.probabilidadesPorDia || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="dia" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: 'rgba(15,12,41,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} formatter={v => `${+v.toFixed(1)}%`} />
                    <Line type="monotone" dataKey="probabilidad" stroke={colors.error} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div style={glass.card}>
                <h4 style={s.chartTitle}>Cadenas de Markov</h4>
                <p style={s.chartSub}>Probabilidad de estados por día</p>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={result.markov?.probabilidadesPorDia || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="dia" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: 'rgba(15,12,41,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} formatter={v => `${+v.toFixed(1)}%`} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="normal" stroke={colors.exito} strokeWidth={2} dot={false} name="Normal" />
                    <Line type="monotone" dataKey="bajo" stroke={colors.warning} strokeWidth={2} dot={false} name="Bajo" />
                    <Line type="monotone" dataKey="agotado" stroke={colors.error} strokeWidth={2} dot={false} name="Agotado" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            {result.markov?.matrizTransicion && (
              <div style={glass.card}>
                <h4 style={s.chartTitle}>Matriz de Transición</h4>
                <div style={{ overflowX: 'auto' }}>
                  <table style={s.matrixTable}>
                    <thead><tr><th style={s.matrixTh}></th><th style={s.matrixTh}>Normal</th><th style={s.matrixTh}>Bajo</th><th style={s.matrixTh}>Agotado</th></tr></thead>
                    <tbody>
                      {MATRIX_STATES.map((name, i) => (
                        <tr key={i}>
                            <td style={{ ...s.matrixTd, fontWeight: 600, color: colors.text }}>{name}</td>
                          {(result.markov.matrizTransicion[i] || []).map((v, j) => (
                            <td key={j} style={s.matrixTd}>{(v * 100).toFixed(1)}%</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {!result && !loading && selectedProduct && (
          <div style={{ ...glass.card, textAlign: 'center', color: colors.textMuted, padding: '3rem' }}>
            <FiPackage size={40} style={{ opacity: 0.2, marginBottom: 12 }} />
            <p style={{ margin: 0 }}>Configurá los parámetros y ejecutá la simulación</p>
          </div>
        )}

        <div style={glass.card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setShowHistory(!showHistory)}>
            <h3 style={{ ...s.cardTitle, margin: 0 }}><FiClock size={15} /> Historial</h3>
            {showHistory ? <FiChevronDown size={16} color={colors.textMuted} /> : <FiChevronRight size={16} color={colors.textMuted} />}
          </div>
          {showHistory && (
            <div style={{ marginTop: 12 }}>
              {history.length === 0 ? (
                <p style={{ textAlign: 'center', color: colors.textMuted, padding: '1rem 0' }}>No hay simulaciones guardadas</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {history.map(h => (
                    <div key={h._id} style={s.historyItem}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <strong style={{ color: colors.text, fontSize: '0.85rem' }}>{h.productoNombre}</strong>
                          <span style={{ fontSize: '0.65rem', color: colors.textMuted }}>{formatDate(h.createdAt)}</span>
                        </div>
                        <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: colors.textMuted }}>
                          Demanda: {h.parametros?.incrementoDemanda}% · Retraso: {h.parametros?.diasRetraso}d · Reponer: {h.parametros?.cantidadReponer}
                        </p>
                        <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: colors.info }}>{h.recomendacion}</p>
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                        <button onClick={() => loadParams(h)} style={s.histBtn} title="Cargar parámetros">Cargar</button>
                        <button onClick={() => deleteHistory(h._id)} style={{ ...s.histBtn, color: colors.error }} title="Eliminar"><FiTrash2 size={12} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';
import api from '../services/api';
import { jsPDF } from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';
import { FiFileText, FiDownload, FiTrash2, FiRefreshCw, FiClock, FiPackage, FiDollarSign, FiAlertTriangle, FiXCircle, FiBarChart2, FiTag, FiTruck } from 'react-icons/fi';

applyPlugin(jsPDF);

function formatDate(d) {
  return new Date(d).toLocaleDateString('es', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function fmt(n) {
  return (n || 0).toLocaleString('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function Reports() {
  const { user } = useAuth();
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, isDark } = theme;
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [currentReport, setCurrentReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [expandedReport, setExpandedReport] = useState(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchHistory();
  }, [user]);

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const { data } = await api.get('/reports/history');
      if (data) setHistory(data);
    } catch {}
    setLoadingHistory(false);
  };

  const generateReport = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post('/reports/generate');
      setCurrentReport(data);
      fetchHistory();
    } catch {}
    setGenerating(false);
  };

  const loadReport = async (id) => {
    try {
      const { data } = await api.get(`/reports/${id}`);
      setCurrentReport(data);
    } catch {}
  };

  const deleteReport = async (id) => {
    try {
      await api.delete(`/reports/${id}`);
      setHistory(prev => prev.filter(h => h._id !== id));
      if (currentReport?._id === id) setCurrentReport(null);
    } catch {}
  };

  const exportPDF = () => {
    if (!currentReport) return;
    try {
      const doc = new jsPDF('l', 'mm', 'a4');
      const pw = 277;
      const m = 10;
      let y = m;
      const r = currentReport.resumen || {};

      doc.setFontSize(18);
      doc.setTextColor(99, 102, 241);
      doc.text('Reporte de Inventario', m, y);
      y += 7;
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generado: ${new Date().toLocaleDateString('es', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, m, y);
      y += 10;

      doc.setFillColor(245, 245, 250);
      doc.setDrawColor(220);
      doc.roundedRect(m, y, pw, 28, 3, 3, 'FD');
      doc.setFontSize(9);
      doc.setTextColor(50);
      doc.text(`Productos: ${r.totalProductos}`, m + 4, y + 7);
      doc.text(`Valor Inventario: $${fmt(r.valorInventario)}`, m + 4, y + 15);
      doc.text(`Valor Costo: $${fmt(r.valorCosto)}`, m + 4, y + 23);
      doc.text(`Ganancia: $${fmt(r.gananciaPotencial)}`, m + 110, y + 7);
      doc.text(`Agotados: ${r.productosAgotados}`, m + 110, y + 15);
      doc.text(`Stock Bajo: ${r.productosStockBajo}`, m + 110, y + 23);
      doc.text(`Categorías: ${r.totalCategorias}`, m + 210, y + 7);
      doc.text(`Proveedores: ${r.totalProveedores}`, m + 210, y + 15);
      y += 34;

      doc.setFontSize(13);
      doc.setTextColor(40);
      doc.text('Productos', m, y);
      y += 6;

      const body = (currentReport.productos || []).map(p => [
        p.name, p.codigoSKU || '—', p.category, p.proveedor,
        String(p.stock), String(p.stockMinimo),
        `$${(p.precioCosto || 0).toFixed(2)}`, `$${(p.precio || 0).toFixed(2)}`,
        p.ubicacion || '—',
      ]);

      doc.autoTable({
        startY: y,
        head: [['Producto', 'SKU', 'Categoría', 'Proveedor', 'Stock', 'Mínimo', 'Costo', 'Precio', 'Ubicación']],
        body,
        headStyles: { fillColor: [30, 30, 50], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7 },
        bodyStyles: { fontSize: 6.5, textColor: [60, 60, 60] },
        alternateRowStyles: { fillColor: [245, 245, 250] },
        styles: { cellPadding: 1.5 },
        margin: { left: m, right: m },
      });
      y = doc.lastAutoTable.finalY + 10;

      if (y > 170) { doc.addPage(); y = m; }

      doc.setFontSize(13);
      doc.setTextColor(40);
      doc.text('Resumen por Categoría', m, y);
      y += 6;

      const catBody = (currentReport.categorias || []).map(c => [
        c.name, String(c.cantidad), `$${fmt(c.valor)}`,
      ]);

      doc.autoTable({
        startY: y,
        head: [['Categoría', 'Productos', 'Valor']],
        body: catBody,
        headStyles: { fillColor: [30, 30, 50], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5, textColor: [60, 60, 60] },
        alternateRowStyles: { fillColor: [245, 245, 250] },
        margin: { left: m, right: m },
      });

      doc.setFontSize(8);
      doc.setTextColor(180);
      doc.text('Sistema de Gestión de Inventario', m, 195);
      doc.text('Página 1', pw + m - 10, 195, { align: 'right' });

      doc.save(`inventario_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (e) {
      console.error('PDF error:', e);
      alert('Error al generar PDF: ' + e.message);
    }
  };

  if (!user) return null;

  const glass = theme.glass;
  const s = {
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    title: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text },
    genBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: 'none', borderRadius: radius.md, background: colors.accent, color: '#fff', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' },
    pdfBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', border: 'none', borderRadius: radius.sm, background: colors.exito, color: '#fff', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' },
    refBtn: { width: 32, height: 32, borderRadius: radius.sm, border: `1px solid ${colors.borde}`, background: colors.superficie2, color: colors.textSecondary, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.6rem' },
    card: { display: 'flex', flexDirection: 'column', gap: 2, padding: '0.75rem', borderRadius: radius.sm, background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)', border: `1px solid ${colors.borde}` },
    lbl: { fontSize: '0.6rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: colors.textMuted },
    val: { fontSize: '1.1rem', fontWeight: 700, color: colors.text },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem' },
    th: { padding: '0.5rem 0.6rem', textAlign: 'left', borderBottom: `1px solid ${colors.borde}`, color: colors.textMuted, fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', whiteSpace: 'nowrap' },
    td: { padding: '0.45rem 0.6rem', borderBottom: `1px solid ${colors.bordeLight}`, color: colors.textSecondary, whiteSpace: 'nowrap' },
    tr: { transition: 'background 0.15s' },
    catGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.6rem' },
    catCard: { display: 'flex', flexDirection: 'column', gap: 2, padding: '0.7rem 0.85rem', borderRadius: radius.sm, background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', border: `1px solid ${colors.borde}` },
    histItem: { display: 'flex', gap: 8, alignItems: 'flex-start', padding: '8px 12px', borderRadius: radius.sm, background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', border: `1px solid ${colors.borde}` },
    histBtn: { display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', border: `1px solid ${colors.borde}`, borderRadius: radius.sm, background: 'transparent', color: colors.info, fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' },
  };

  return (
    <div style={{ transition: 'color 0.3s ease' }}>
      <div style={s.header}>
        <h1 style={s.title}>Reportes</h1>
        <button onClick={generateReport} disabled={generating} style={generating ? { ...s.genBtn, opacity: 0.6 } : s.genBtn}>
          {generating ? 'Generando…' : <><FiFileText size={15} /> Generar Reporte</>}
        </button>
      </div>

      {currentReport && (
        <div style={glass.card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: colors.text }}>{currentReport.nombre}</h3>
            <button onClick={exportPDF} style={s.pdfBtn}><FiDownload size={14} /> Exportar PDF</button>
          </div>

          <div style={s.grid}>
            <div style={s.card}>
              <FiPackage size={18} color={colors.info} />
              <span style={s.lbl}>Productos</span>
              <span style={s.val}>{currentReport.resumen?.totalProductos}</span>
            </div>
            <div style={s.card}>
              <FiDollarSign size={18} color={colors.exito} />
              <span style={s.lbl}>Valor</span>
              <span style={s.val}>${fmt(currentReport.resumen?.valorInventario)}</span>
            </div>
            <div style={s.card}>
              <FiBarChart2 size={18} color={colors.accent} />
              <span style={s.lbl}>Ganancia</span>
              <span style={s.val}>${fmt(currentReport.resumen?.gananciaPotencial)}</span>
            </div>
            <div style={s.card}>
              <FiXCircle size={18} color={colors.error} />
              <span style={s.lbl}>Agotados</span>
              <span style={s.val}>{currentReport.resumen?.productosAgotados}</span>
            </div>
            <div style={s.card}>
              <FiAlertTriangle size={18} color={colors.warning} />
              <span style={s.lbl}>Stock Bajo</span>
              <span style={s.val}>{currentReport.resumen?.productosStockBajo}</span>
            </div>
            <div style={s.card}>
              <FiTag size={18} color={colors.textMuted} />
              <span style={s.lbl}>Categorías</span>
              <span style={s.val}>{currentReport.resumen?.totalCategorias}</span>
            </div>
            <div style={s.card}>
              <FiTruck size={18} color={colors.textMuted} />
              <span style={s.lbl}>Proveedores</span>
              <span style={s.val}>{currentReport.resumen?.totalProveedores}</span>
            </div>
          </div>

          <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
            <table style={s.table}>
              <thead><tr>
                <th style={s.th}>Producto</th>
                <th style={s.th}>SKU</th>
                <th style={s.th}>Categoría</th>
                <th style={s.th}>Proveedor</th>
                <th style={s.th}>Stock</th>
                <th style={s.th}>Mínimo</th>
                <th style={s.th}>Costo</th>
                <th style={s.th}>Precio</th>
              </tr></thead>
              <tbody>
                {(currentReport.productos || []).map((p, i) => (
                  <tr key={i} style={s.tr}>
                    <td style={s.td}><span style={{ fontWeight: 600, color: colors.text }}>{p.name}</span></td>
                    <td style={s.td}>{p.codigoSKU}</td>
                    <td style={s.td}>{p.category}</td>
                    <td style={s.td}>{p.proveedor}</td>
                    <td style={{ ...s.td, color: p.stock === 0 ? colors.error : p.stock <= p.stockMinimo ? colors.warning : colors.text, fontWeight: 600 }}>{p.stock}</td>
                    <td style={s.td}>{p.stockMinimo}</td>
                    <td style={s.td}>${(p.precioCosto || 0).toFixed(2)}</td>
                    <td style={s.td}>${(p.precio || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {(currentReport.categorias || []).length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', fontWeight: 600, color: colors.text }}>Resumen por Categoría</h4>
              <div style={s.catGrid}>
                {currentReport.categorias.map((c, i) => (
                  <div key={i} style={s.catCard}>
                    <strong style={{ color: colors.text, fontSize: '0.8rem' }}>{c.name}</strong>
                    <span style={{ fontSize: '0.72rem', color: colors.textMuted }}>{c.cantidad} producto{c.cantidad !== 1 ? 's' : ''}</span>
                    <span style={{ fontSize: '0.8rem', color: colors.exito, fontWeight: 600 }}>${fmt(c.valor)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ ...glass.card, marginTop: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: colors.text, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FiClock size={15} /> Historial
          </h3>
          <button onClick={fetchHistory} style={s.refBtn}><FiRefreshCw size={13} /></button>
        </div>
        {loadingHistory ? (
          <p style={{ textAlign: 'center', color: colors.textMuted, padding: '2rem 0' }}>Cargando…</p>
        ) : history.length === 0 ? (
          <p style={{ textAlign: 'center', color: colors.textMuted, padding: '2rem 0' }}>No hay reportes guardados</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {history.map(h => (
              <div key={h._id} style={s.histItem}>
                <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => setExpandedReport(expandedReport === h._id ? null : h._id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FiFileText size={14} color={colors.accent} />
                    <strong style={{ color: colors.text, fontSize: '0.85rem' }}>{h.nombre}</strong>
                    <span style={{ fontSize: '0.65rem', color: colors.textMuted }}>{formatDate(h.createdAt)}</span>
                  </div>
                  {expandedReport === h._id && (
                    <div style={{ marginTop: 6, paddingLeft: 22 }}>
                      <p style={{ margin: '2px 0', fontSize: '0.72rem', color: colors.textMuted }}>
                        {h.resumen?.totalProductos} productos · ${fmt(h.resumen?.valorInventario)} valor · {h.resumen?.productosAgotados} agotados · {h.resumen?.productosStockBajo} stock bajo
                      </p>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button onClick={() => loadReport(h._id)} style={s.histBtn}>Ver</button>
                  <button onClick={() => deleteReport(h._id)} style={{ ...s.histBtn, color: colors.error }}><FiTrash2 size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

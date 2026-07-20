import { useNavigate } from 'react-router-dom';
import { FiPackage, FiBox, FiChevronRight, FiTrendingUp, FiAlertTriangle } from 'react-icons/fi';
import { colors, radius } from '../theme';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={s.page}>
      <style>{`
        @keyframes lpFadeIn { 0% { opacity: 0; transform: translateY(24px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes lpFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes lpFloat2 { 0%, 100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-6px) rotate(1deg); } }
        @keyframes lpBarGrow { 0% { height: 0%; } 100% { height: var(--h); } }
        @keyframes gradBg { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
      `}</style>

      <nav style={s.nav}>
        <div style={s.navInner}>
          <div style={s.navBrand}>
            <div style={s.navLogo}><FiBox size={18} /></div>
            <span style={s.navName}>Inventario</span>
          </div>
          <div style={s.navActions}>
            <button onClick={() => navigate('/login')} style={s.navLogin}>Iniciar sesión</button>
            <button onClick={() => navigate('/register')} style={s.navCta}>Comenzar gratis</button>
          </div>
        </div>
      </nav>

      <section style={s.hero}>
        <div style={s.heroInner}>
          <div style={s.heroLeft}>
            <div style={s.heroTag}>
              <FiPackage size={13} />
              <span>SISTEMA DE INVENTARIO</span>
            </div>
            <h1 style={s.heroTitle}>
              ORGANIZÁ Y CONTROLÁ<br />
              TU INVENTARIO DESDE<br />
              UN SOLO LUGAR
            </h1>
            <p style={s.heroSub}>
              Gestioná stock, registrá movimientos, controlá ventas y simulá
              la demanda futura de tu negocio con herramientas inteligentes.
            </p>
            <div style={s.heroBtns}>
              <button onClick={() => navigate('/register')} style={s.heroCta}>Comenzar gratis</button>
            </div>
          </div>

          <div style={s.heroRight}>
            <div style={s.monitorWrap}>
              <div style={s.monitor}>
                <div style={s.monitorBezel}>
                  <div style={s.screen}>
                    <div style={s.screenTop}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <FiBox size={11} color="#e94560" />
                        <span style={{ fontSize: '0.55rem', fontWeight: 700, color: 'rgba(255,255,255,0.7)', letterSpacing: '-0.01em' }}>Inventario</span>
                      </div>
                      <div style={s.onlineDot} />
                    </div>
                    <div style={s.kpiRow}>
                      {[
                        { label: 'Productos', value: '1,250', color: '#4fc3f7' },
                        { label: 'Stock Bajo', value: '23', color: '#fdd835' },
                        { label: 'Valor Total', value: '$48.2k', color: '#81c784' },
                        { label: 'Ventas Hoy', value: '$1,240', color: '#e94560' },
                      ].map((k, i) => (
                        <div key={i} style={s.kpiCard}>
                          <span style={s.kpiLabel}>{k.label}</span>
                          <span style={{ ...s.kpiValue, color: k.color }}>{k.value}</span>
                        </div>
                      ))}
                    </div>
                    <div style={s.chartRow}>
                      <div style={s.chartLabel}>Movimientos (7 días)</div>
                      <div style={s.chartBars}>
                        {[35, 55, 42, 70, 60, 85, 65].map((h, i) => (
                          <div key={i} style={s.barCol}>
                            <div style={{ ...s.bar, height: `${h}%`, background: i === 5 ? '#e94560' : 'rgba(255,255,255,0.12)', animation: `lpBarGrow 0.8s ease ${0.2 + i * 0.08}s both` }} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div style={s.tableWrap}>
                      <div style={s.tableHeader}>
                        <span>Producto</span><span>SKU</span><span>Stock</span><span>Estado</span>
                      </div>
                      {[
                        { name: 'Camiseta', sku: 'CMS-01', stock: 45, ok: true },
                        { name: 'Gorra', sku: 'GOR-02', stock: 8, ok: false },
                        { name: 'Taza', sku: 'TAZ-03', stock: 120, ok: true },
                        { name: 'Llavero', sku: 'LLA-04', stock: 0, ok: false },
                      ].map((r, i) => (
                        <div key={i} style={s.tableRow}>
                          <span style={{ fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>{r.name}</span>
                          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.55rem' }}>{r.sku}</span>
                          <span style={{ color: r.stock === 0 ? '#e94560' : 'rgba(255,255,255,0.7)' }}>{r.stock}</span>
                          <span style={{ fontSize: '0.5rem', padding: '1px 6px', borderRadius: 4, textAlign: 'center', background: r.ok ? 'rgba(129,199,132,0.15)' : 'rgba(233,69,96,0.15)', color: r.ok ? '#81c784' : '#e94560', fontWeight: 600 }}>{r.stock === 0 ? 'Agotado' : r.ok ? 'Normal' : 'Bajo'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div style={s.standNeck} />
              <div style={s.standBase} />
            </div>

            <div style={s.floatCard1}>
              <FiPackage size={18} color={colors.exito} />
              <div>
                <span style={s.floatTitle}>Stock controlado</span>
                <span style={s.floatDesc}>Actualización en tiempo real</span>
              </div>
            </div>
            <div style={s.floatCard2}>
              <FiTrendingUp size={18} color={colors.info} />
              <div>
                <span style={s.floatTitle}>Simulación activa</span>
                <span style={s.floatDesc}>Monte Carlo + Markov</span>
              </div>
            </div>
            <div style={s.floatCard3}>
              <FiAlertTriangle size={18} color={colors.warning} />
              <div>
                <span style={s.floatTitle}>Alertas automáticas</span>
                <span style={s.floatDesc}>Stock bajo y agotados</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer style={s.footer}>
        <span>© {new Date().getFullYear()} Inventario — Sistema de Gestión</span>
      </footer>
    </div>
  );
}

const s = {
  page: {
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
    background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    backgroundSize: '200% 200%', animation: 'gradBg 15s ease infinite',
    color: '#fff', minHeight: '100vh', overflowX: 'hidden',
  },
  nav: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
    background: 'rgba(15,12,41,0.8)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  navInner: {
    maxWidth: 1100, margin: '0 auto', padding: '0 1.5rem',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    height: 60,
  },
  navBrand: { display: 'flex', alignItems: 'center', gap: 10, cursor: 'default' },
  navLogo: { width: 34, height: 34, borderRadius: radius.md, background: 'linear-gradient(135deg, #e94560, #f5576c)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  navName: { fontSize: '1rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' },
  navActions: { display: 'flex', alignItems: 'center', gap: 8 },
  navLogin: { padding: '0.5rem 1.1rem', borderRadius: radius.md, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: 'rgba(255,255,255,0.8)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' },
  navCta: { padding: '0.5rem 1.1rem', borderRadius: radius.md, border: 'none', background: colors.accent, color: '#fff', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' },
  hero: { paddingTop: 60, minHeight: '100vh', display: 'flex', alignItems: 'center' },
  heroInner: { maxWidth: 1100, margin: '0 auto', padding: '3rem 1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center', width: '100%' },
  heroLeft: { animation: 'lpFadeIn 0.6s ease' },
  heroTag: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0.3rem 0.8rem', borderRadius: radius.sm, background: 'rgba(233,69,96,0.15)', color: colors.accent, fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', marginBottom: '1.5rem' },
  heroTitle: { margin: 0, fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#fff' },
  heroSub: { margin: '1rem 0 1.5rem', fontSize: '0.95rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.5)', maxWidth: 420 },
  heroBtns: { display: 'flex', alignItems: 'center', gap: 14 },
  heroCta: { padding: '0.75rem 1.8rem', borderRadius: radius.md, border: 'none', background: colors.accent, color: '#fff', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 16px rgba(233,69,96,0.3)' },
  heroRight: { position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 480, animation: 'lpFadeIn 0.6s ease 0.15s both' },
  monitorWrap: { position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' },
  monitor: { width: 380, borderRadius: 12, background: 'rgba(20,18,40,0.9)', padding: 8, boxShadow: '0 16px 48px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.08)' },
  monitorBezel: { width: '100%', borderRadius: 8, overflow: 'hidden', background: '#0f0c29' },
  screen: { padding: 12, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 260 },
  screenTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  onlineDot: { width: 6, height: 6, borderRadius: '50%', background: '#81c784', boxShadow: '0 0 6px rgba(129,199,132,0.5)' },
  kpiRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 },
  kpiCard: { padding: '8px 6px', borderRadius: 6, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'center' },
  kpiLabel: { fontSize: '0.5rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  kpiValue: { fontSize: '0.9rem', fontWeight: 700 },
  chartRow: { padding: '6px 0' },
  chartLabel: { fontSize: '0.5rem', color: 'rgba(255,255,255,0.4)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' },
  chartBars: { display: 'flex', alignItems: 'flex-end', gap: 4, height: 40 },
  barCol: { flex: 1, display: 'flex', alignItems: 'flex-end', height: '100%' },
  bar: { width: '100%', borderRadius: '2px 2px 0 0', minHeight: 2 },
  tableWrap: { border: '1px solid rgba(255,255,255,0.06)', borderRadius: 6, overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1fr 0.7fr 0.5fr 0.6fr', gap: 4, padding: '5px 8px', fontSize: '0.5rem', color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.03)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  tableRow: { display: 'grid', gridTemplateColumns: '1fr 0.7fr 0.5fr 0.6fr', gap: 4, padding: '5px 8px', fontSize: '0.55rem', borderTop: '1px solid rgba(255,255,255,0.04)', alignItems: 'center' },
  standNeck: { width: 4, height: 32, background: 'linear-gradient(180deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))', borderRadius: '0 0 2px 2px' },
  standBase: { width: 120, height: 6, background: 'linear-gradient(180deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))', borderRadius: 3, boxShadow: '0 2px 6px rgba(0,0,0,0.2)' },
  floatCard1: { position: 'absolute', top: '28%', right: -20, zIndex: 3, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', animation: 'lpFloat 3s ease-in-out infinite' },
  floatCard2: { position: 'absolute', top: '52%', left: -24, zIndex: 3, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', animation: 'lpFloat2 3.5s ease-in-out infinite' },
  floatCard3: { position: 'absolute', bottom: '22%', right: -16, zIndex: 3, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '10px 12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', animation: 'lpFloat 4s ease-in-out infinite' },
  floatTitle: { display: 'block', fontSize: '0.7rem', fontWeight: 600, color: '#fff' },
  floatDesc: { display: 'block', fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)', marginTop: 1 },
  footer: { textAlign: 'center', padding: '1.5rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', borderTop: '1px solid rgba(255,255,255,0.05)' },
};
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiLogIn, FiAlertCircle, FiBox } from 'react-icons/fi';
import { colors, radius, font, _inputStyle as inputStyle, _labelStyle as labelStyle, _btnPrimary as btnPrimary } from '../theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await login(email, password); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Error al iniciar sesión'); }
  };

  return (
    <div style={s.bg}>
      <style>{`@keyframes gradBg { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }`}</style>
      <div style={s.card}>
        <div style={s.logoBox}>
          <div style={s.logoIcon}><FiBox size={24} /></div>
          <h1 style={s.brand}>Inventario</h1>
          <p style={s.tagline}>Sistema de Gestión</p>
        </div>
        <form onSubmit={handleSubmit} style={s.form}>
          {error && (
            <div style={s.errorBox}>
              <FiAlertCircle size={13} /><span>{error}</span>
            </div>
          )}
          <div>
            <label style={labelStyle}>Email</label>
            <div style={s.inputGroup}>
              <FiMail size={14} style={s.inputIcon} />
              <input type="email" placeholder="tu@email.com" value={email} onChange={e => setEmail(e.target.value)} required style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Contraseña</label>
            <div style={s.inputGroup}>
              <FiLock size={14} style={s.inputIcon} />
              <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required style={inputStyle} />
            </div>
          </div>
          <button type="submit" style={btnPrimary}><FiLogIn size={15} /> Ingresar</button>
        </form>
        <p style={s.footerText}>
          ¿No tenés cuenta? <Link to="/register" style={s.link}>Registrate</Link>
        </p>
      </div>
    </div>
  );
}

const s = {
  bg: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    backgroundSize: '200% 200%', animation: 'gradBg 15s ease infinite',
  },
  card: {
    width: 380,
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 20,
    padding: '2.5rem 2rem',
    boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
  },
  logoBox: { textAlign: 'center', marginBottom: '2rem' },
  logoIcon: {
    width: 52, height: 52, borderRadius: 16,
    background: 'linear-gradient(135deg, #e94560, #f5576c)',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, boxShadow: '0 8px 24px rgba(233,69,96,0.35)',
  },
  brand: { margin: 0, fontSize: '1.4rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' },
  tagline: { margin: '4px 0 0', fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', letterSpacing: '0.08em' },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  inputGroup: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: 12, color: 'rgba(255,255,255,0.45)', pointerEvents: 'none' },
  errorBox: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '0.6rem 0.8rem', borderRadius: radius.md,
    background: 'rgba(233,69,96,0.12)', color: colors.error, fontSize: '0.8rem',
  },
  footerText: { textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)' },
  link: { color: colors.accent, textDecoration: 'none', fontWeight: 600 },
};
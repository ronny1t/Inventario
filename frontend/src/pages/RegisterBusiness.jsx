import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { FiSave, FiSkipForward, FiAlertCircle, FiBox } from 'react-icons/fi';
import { colors, radius, _inputStyle as inputStyle, _labelStyle as labelStyle, _btnPrimary as btnPrimary } from '../theme';

export default function RegisterBusiness() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await api.post('/business', { name, address, phone, email }); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Error al registrar negocio'); }
  };

  return (
    <div style={s.bg}>
      <style>{`@keyframes gradBg { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }`}</style>
      <div style={s.card}>
        <div style={s.logoBox}>
          <div style={s.logoIcon}><FiBox size={22} /></div>
          <h1 style={s.brand}>Registrar Negocio</h1>
          <p style={s.tagline}>Completá los datos de tu empresa</p>
        </div>
        <form onSubmit={handleSubmit} style={s.form}>
          {error && <div style={s.errorBox}><FiAlertCircle size={13} /><span>{error}</span></div>}
          <div><label style={labelStyle}>Nombre *</label><input value={name} onChange={e => setName(e.target.value)} required style={inputStyle} /></div>
          <div><label style={labelStyle}>Dirección</label><input value={address} onChange={e => setAddress(e.target.value)} style={inputStyle} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
            <div><label style={labelStyle}>Teléfono</label><input value={phone} onChange={e => setPhone(e.target.value)} style={inputStyle} /></div>
            <div><label style={labelStyle}>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} /></div>
          </div>
          <button type="submit" style={btnPrimary}><FiSave size={15} /> Guardar Negocio</button>
        </form>
        <button onClick={() => navigate('/dashboard')} style={s.skipBtn}><FiSkipForward size={13} /> Omitir por ahora</button>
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
    width: 420,
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 20,
    padding: '2.5rem 2rem',
    boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
  },
  logoBox: { textAlign: 'center', marginBottom: '2rem' },
  logoIcon: { width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg, #e94560, #f5576c)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, boxShadow: '0 8px 24px rgba(233,69,96,0.35)' },
  brand: { margin: 0, fontSize: '1.3rem', fontWeight: 700, color: '#fff' },
  tagline: { margin: '4px 0 0', fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)' },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  errorBox: { display: 'flex', alignItems: 'center', gap: 8, padding: '0.6rem 0.8rem', borderRadius: radius.md, background: 'rgba(233,69,96,0.12)', color: colors.error, fontSize: '0.8rem' },
  skipBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%', marginTop: 12, padding: '0.5rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', borderRadius: radius.md, color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem', cursor: 'pointer' },
};
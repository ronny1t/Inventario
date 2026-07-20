import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FiSave, FiLock, FiUser, FiMail, FiPhone, FiMapPin, FiHome } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { getTheme } from '../theme';

export default function Profile() {
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, glass } = theme;
  const s = {
  title: { margin: '0 0 1.5rem', fontSize: '1.5rem', fontWeight: 700, color: colors.text },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' },
  cardTitle: { margin: '0 0 1rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: 8, color: colors.text, fontWeight: 600 },
  label: { display: 'flex', alignItems: 'center', gap: 4, marginBottom: '0.25rem', fontSize: '0.78rem', color: colors.textSecondary, fontWeight: 600 },
};
  const { user } = useAuth();
  const navigate = useNavigate();
  const [businessForm, setBusinessForm] = useState({ name: '', address: '', phone: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [loading, setLoading] = useState(false);
  const [businessError, setBusinessError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [businessSuccess, setBusinessSuccess] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (isAdmin) loadBusinessData();
  }, [user]);

  const loadBusinessData = async () => {
    try { const { data } = await api.get('/business'); setBusinessForm(data); }
    catch { setBusinessError('Error al cargar datos del negocio'); }
  };

  const handleBusinessSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await api.put('/business', businessForm); setBusinessSuccess('Datos actualizados'); setBusinessError(''); }
    catch { setBusinessError('Error al actualizar'); setBusinessSuccess(''); }
    finally { setLoading(false); }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await api.put('/auth/change-password', passwordForm);
      setPasswordSuccess('Contraseña cambiada'); setPasswordError('');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Error al cambiar contraseña');
      setPasswordSuccess('');
    } finally { setLoading(false); }
  };

  if (!user) return null;

  const msgError = { ...glass.badge, ...glass.badgeError };
  const msgSuccess = { ...glass.badge, ...glass.badgeSuccess };

  return (
    <div>
      <h1 style={s.title}>Perfil</h1>

      <div style={s.grid}>
        {isAdmin && (
          <div style={glass.card}>
            <h2 style={s.cardTitle}><FiHome size={16} /> Información del Negocio</h2>
            {businessError && <div style={msgError}>{businessError}</div>}
            {businessSuccess && <div style={msgSuccess}>{businessSuccess}</div>}
            <form onSubmit={handleBusinessSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div><label style={s.label}><FiHome size={13} /> Nombre</label><input value={businessForm.name} onChange={e => setBusinessForm({...businessForm, name: e.target.value})} required style={glass.input} /></div>
              <div><label style={s.label}><FiMapPin size={13} /> Dirección</label><input value={businessForm.address} onChange={e => setBusinessForm({...businessForm, address: e.target.value})} style={glass.input} /></div>
              <div><label style={s.label}><FiPhone size={13} /> Teléfono</label><input value={businessForm.phone} onChange={e => setBusinessForm({...businessForm, phone: e.target.value})} style={glass.input} /></div>
              <div><label style={s.label}><FiMail size={13} /> Email</label><input type="email" value={businessForm.email} onChange={e => setBusinessForm({...businessForm, email: e.target.value})} required style={glass.input} /></div>
              <button type="submit" disabled={loading} style={loading ? glass.btnSecondary : glass.btnPrimary}><FiSave size={15} /> Guardar</button>
            </form>
          </div>
        )}

        <div style={glass.card}>
          <h2 style={s.cardTitle}><FiLock size={16} /> Cambiar Contraseña</h2>
          {passwordError && <div style={msgError}>{passwordError}</div>}
          {passwordSuccess && <div style={msgSuccess}>{passwordSuccess}</div>}
          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div><label style={s.label}><FiLock size={13} /> Actual</label><input type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} required style={glass.input} /></div>
            <div><label style={s.label}><FiLock size={13} /> Nueva</label><input type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} required minLength={6} style={glass.input} /></div>
            <button type="submit" disabled={loading} style={loading ? glass.btnSecondary : glass.btnPrimary}><FiSave size={15} /> Cambiar</button>
          </form>
        </div>
      </div>

      <div style={{ ...glass.card, marginTop: '1.5rem' }}>
        <h2 style={s.cardTitle}><FiUser size={16} /> Cuenta</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.5rem', fontSize: font.sizeSm, color: colors.textSecondary }}>
          <div><strong style={{ color: colors.text }}>Nombre:</strong> {user?.name || 'N/A'}</div>
          <div><strong style={{ color: colors.text }}>Email:</strong> {user?.email || 'N/A'}</div>
          <div><strong style={{ color: colors.text }}>Rol:</strong> <span style={{ textTransform: 'capitalize' }}>{user?.role === 'admin' ? 'Administrador' : 'Empleado'}</span></div>
        </div>
      </div>
    </div>
  );
}

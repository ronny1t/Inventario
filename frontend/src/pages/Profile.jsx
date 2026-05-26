import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [businessForm, setBusinessForm] = useState({ 
    name: '', 
    address: '', 
    phone: '', 
    email: '' 
  });
  const [passwordForm, setPasswordForm] = useState({ 
    currentPassword: '', 
    newPassword: '' 
  });
  const [loading, setLoading] = useState(false);
  const [businessError, setBusinessError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [businessSuccess, setBusinessSuccess] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadBusinessData();
  }, [user]);

  const loadBusinessData = async () => {
    try {
      const { data } = await api.get('/business');
      setBusinessForm(data);
    } catch (err) {
      console.error(err);
      setBusinessError('Error al cargar los datos del negocio');
    }
  };

  const handleBusinessChange = (e) => {
    setBusinessForm({ ...businessForm, [e.target.name]: e.target.value });
    setBusinessError('');
    setBusinessSuccess('');
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
    setPasswordError('');
    setPasswordSuccess('');
  };

  const handleBusinessSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/business', businessForm);
      setBusinessSuccess('Datos del negocio actualizados correctamente');
      setBusinessError('');
    } catch (err) {
      console.error(err);
      setBusinessError('Error al actualizar los datos del negocio');
      setBusinessSuccess('');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/change-password', passwordForm);
      setPasswordSuccess('Contraseña cambiada correctamente');
      setPasswordError('');
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setPasswordError(err.response.data.message);
      } else {
        setPasswordError('Error al cambiar la contraseña');
      }
      setPasswordSuccess('');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div style={styles.container}>
      <h1>Perfil del Negocio</h1>
      
      <div style={styles.formsContainer}>
        {/* Business Information Form */}
        <div style={styles.formCard}>
          <h2>Información del Negocio</h2>
          {businessError && <div style={styles.error}>{businessError}</div>}
          {businessSuccess && <div style={styles.success}>{businessSuccess}</div>}
          <form onSubmit={handleBusinessSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label>Nombre del Negocio:</label>
              <input 
                type="text" 
                name="name" 
                value={businessForm.name} 
                onChange={handleBusinessChange}
                required
                style={styles.input}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label>Dirección:</label>
              <input 
                type="text" 
                name="address" 
                value={businessForm.address} 
                onChange={handleBusinessChange}
                style={styles.input}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label>Teléfono:</label>
              <input 
                type="tel" 
                name="phone" 
                value={businessForm.phone} 
                onChange={handleBusinessChange}
                style={styles.input}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label>Correo Electrónico:</label>
              <input 
                type="email" 
                name="email" 
                value={businessForm.email} 
                onChange={handleBusinessChange}
                required
                style={styles.input}
              />
            </div>
            
            <button type="submit" disabled={loading} style={loading ? styles.buttonDisabled : styles.button}>
              {loading ? 'Actualizando...' : 'Actualizar Información'}
            </button>
          </form>
        </div>
        
        {/* Password Change Form */}
        <div style={styles.formCard}>
          <h2>Cambiar Contraseña</h2>
          {passwordError && <div style={styles.error}>{passwordError}</div>}
          {passwordSuccess && <div style={styles.success}>{passwordSuccess}</div>}
          <form onSubmit={handlePasswordSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label>Contraseña Actual:</label>
              <input 
                type="password" 
                name="currentPassword" 
                value={passwordForm.currentPassword} 
                onChange={handlePasswordChange}
                required
                style={styles.input}
              />
            </div>
            
            <div style={styles.formGroup}>
              <label>Nueva Contraseña:</label>
              <input 
                type="password" 
                name="newPassword" 
                value={passwordForm.newPassword} 
                onChange={handlePasswordChange}
                required
                minLength={6}
                style={styles.input}
              />
            </div>
            
            <button type="submit" disabled={loading} style={loading ? styles.buttonDisabled : styles.button}>
              {loading ? 'Cambiando...' : 'Cambiar Contraseña'}
            </button>
          </form>
        </div>
      </div>
      
      {/* Account Info */}
      <div style={styles.infoCard}>
        <h2>Información de la Cuenta</h2>
        <p><strong>Nombre:</strong> {user?.name || 'N/A'}</p>
        <p><strong>Correo:</strong> {user?.email || 'N/A'}</p>
        <p><strong>Rol:</strong> {user?.role || 'N/A'}</p>
        <p><strong>Negocio Asociado:</strong> {user?.business ? user.business.name : 'Ninguno'}</p>
        {/* In a real app, you would show the creation date from the user object */}
        <p><strong>Fecha de Registro:</strong> {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '2rem', maxWidth: 1000, margin: '0 auto' },
  formsContainer: { 
    display: 'grid', 
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
    gap: '2rem',
    marginBottom: '2rem' 
  },
  formCard: { 
    background: '#fff', 
    borderRadius: '8px', 
    padding: '1.5rem', 
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)' 
  },
  infoCard: {
    background: '#fff', 
    borderRadius: '8px', 
    padding: '1.5rem', 
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  form: { 
    display: 'flex', 
    flexDirection: 'column' 
  },
  formGroup: { 
    marginBottom: '1rem' 
  },
  label: { 
    display: 'block', 
    marginBottom: '0.3rem', 
    fontWeight: 'bold' 
  },
  input: { 
    padding: '0.5rem', 
    border: '1px solid #ccc', 
    borderRadius: '4px', 
    fontSize: '0.9rem' 
  },
  button: { 
    padding: '0.5rem 1rem', 
    background: '#1a1a2e', 
    color: '#fff', 
    border: 'none', 
    borderRadius: '4px', 
    cursor: 'pointer',
    fontSize: '1rem',
    marginTop: '1rem'
  },
  buttonDisabled: {
    padding: '0.5rem 1rem',
    background: '#ccc',
    color: '#666',
    border: 'none',
    borderRadius: '4px',
    cursor: 'not-allowed',
    fontSize: '1rem',
    marginTop: '1rem'
  },
  success: {
    backgroundColor: '#d4edda',
    border: '1px solid #c3e6cb',
    color: '#155724',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem'
  },
  error: {
    backgroundColor: '#f8d7da',
    border: '1px solid #f5c6cb',
    color: '#721c24',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem'
  }
};
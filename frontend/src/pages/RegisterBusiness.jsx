import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function RegisterBusiness() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/business', { name, address, phone, email });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar negocio');
    }
  };

  const skip = () => navigate('/dashboard');

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2>Registrar Negocio</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input placeholder="Nombre del negocio" value={name} onChange={(e) => setName(e.target.value)} required style={styles.input} />
        <input placeholder="Dirección" value={address} onChange={(e) => setAddress(e.target.value)} style={styles.input} />
        <input placeholder="Teléfono" value={phone} onChange={(e) => setPhone(e.target.value)} style={styles.input} />
        <input type="email" placeholder="Email del negocio" value={email} onChange={(e) => setEmail(e.target.value)} style={styles.input} />
        <button type="submit" style={styles.btn}>Guardar Negocio</button>
        <button type="button" onClick={skip} style={styles.skip}>Omitir por ahora</button>
      </form>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f2f5' },
  form: { background: '#fff', padding: '2rem', borderRadius: 8, boxShadow: '0 2px 10px rgba(0,0,0,0.1)', width: 400, display: 'flex', flexDirection: 'column' },
  input: { marginBottom: '1rem', padding: '0.6rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '1rem' },
  btn: { padding: '0.6rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '1rem', marginBottom: '0.5rem' },
  skip: { padding: '0.4rem', background: 'transparent', color: '#888', border: '1px solid #ccc', borderRadius: 4, cursor: 'pointer' },
  error: { color: 'red', marginBottom: '0.5rem' },
};

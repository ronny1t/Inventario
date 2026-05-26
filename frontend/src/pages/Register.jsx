import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(name, email, password);
      navigate('/register-business');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse');
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2>Crear Cuenta</h2>
        {error && <p style={styles.error}>{error}</p>}
        <input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} required style={styles.input} />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required style={styles.input} />
        <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} style={styles.input} />
        <button type="submit" style={styles.btn}>Registrarse</button>
        <p style={styles.text}>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </form>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f2f5' },
  form: { background: '#fff', padding: '2rem', borderRadius: 8, boxShadow: '0 2px 10px rgba(0,0,0,0.1)', width: 400, display: 'flex', flexDirection: 'column' },
  input: { marginBottom: '1rem', padding: '0.6rem', border: '1px solid #ccc', borderRadius: 4, fontSize: '1rem' },
  btn: { padding: '0.6rem', background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: '1rem' },
  error: { color: 'red', marginBottom: '0.5rem' },
  text: { marginTop: '1rem', textAlign: 'center' },
};

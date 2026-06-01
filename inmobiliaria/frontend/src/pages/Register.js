import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';

export default function Register() {
  const [form, setForm] = useState({ email:'', full_name:'', password:'', role:'cliente' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const handle = (e) => setForm({...form, [e.target.name]: e.target.value});

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      nav('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display:'flex', justifyContent:'center', padding:'4rem 1rem' }}>
      <div className="card" style={{ width:'100%', maxWidth:420, padding:'2rem' }}>
        <h2 style={{ marginBottom:'1.5rem', textAlign:'center' }}>Crear cuenta</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Nombre completo</label>
            <input name="full_name" value={form.full_name} onChange={handle} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={form.email} onChange={handle} required />
          </div>
          <div className="form-group">
            <label>Contraseña</label>
            <input type="password" name="password" value={form.password} onChange={handle} required />
          </div>
          <div className="form-group">
            <label>Tipo de cuenta</label>
            <select name="role" value={form.role} onChange={handle}>
              <option value="cliente">Cliente</option>
              <option value="agente">Agente Inmobiliario</option>
            </select>
          </div>
          {error && <p className="error-msg">{error}</p>}
          <button className="btn btn-primary" style={{ width:'100%' }} disabled={loading}>
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>
        </form>
        <p style={{ textAlign:'center', marginTop:'1rem', fontSize:'.9rem', color:'#64748b' }}>
          ¿Ya tienes cuenta? <Link to="/login" style={{ color:'#2563eb' }}>Ingresar</Link>
        </p>
      </div>
    </div>
  );
}

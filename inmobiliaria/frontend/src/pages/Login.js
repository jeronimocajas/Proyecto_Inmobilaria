import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const handle = (e) => setForm({...form, [e.target.name]: e.target.value});

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      nav(['agente','admin'].includes(user.role) ? '/dashboard' : '/');
    } catch {
      setError('Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&family=Playfair+Display:wght@700;900&display=swap');

        .login-left {
          flex:1; background:#0a0a0f; position:relative; overflow:hidden;
          display:flex; align-items:center; justify-content:center;
          padding:3rem;
        }
        .login-left::before {
          content:''; position:absolute; inset:0;
          background-image: linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),
                            linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);
          background-size:50px 50px;
        }
        .blob-l1 { position:absolute; width:500px; height:500px; background:radial-gradient(circle,rgba(234,88,12,.3) 0%,transparent 70%); top:-100px; left:-100px; border-radius:50%; filter:blur(60px); animation:blob 8s ease-in-out infinite; }
        .blob-l2 { position:absolute; width:350px; height:350px; background:radial-gradient(circle,rgba(124,58,237,.25) 0%,transparent 70%); bottom:-50px; right:-50px; border-radius:50%; filter:blur(50px); animation:blob 10s ease-in-out infinite reverse; }
        @keyframes blob { 0%,100%{transform:scale(1) translate(0,0)} 33%{transform:scale(1.05) translate(20px,-15px)} 66%{transform:scale(.95) translate(-15px,10px)} }

        .login-brand { position:relative; z-index:2; text-align:center; }
        .brand-icon { font-size:4rem; margin-bottom:1.5rem; display:block; }
        .brand-name { font-family:'Playfair Display',serif; font-size:2.8rem; font-weight:900; color:#fff; line-height:1.1; margin-bottom:1rem; }
        .brand-name span { background:linear-gradient(135deg,#f97316,#ec4899); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
        .brand-desc { color:rgba(255,255,255,.45); font-size:1rem; line-height:1.7; max-width:320px; margin:0 auto 2.5rem; }

        .login-features { display:flex; flex-direction:column; gap:.75rem; }
        .feat-item { display:flex; align-items:center; gap:.75rem; color:rgba(255,255,255,.6); font-size:.9rem; }
        .feat-icon { width:32px; height:32px; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:.9rem; flex-shrink:0; }

        .login-right {
          width:480px; background:#fff; display:flex; align-items:center;
          justify-content:center; padding:3rem;
        }
        .login-form-wrap { width:100%; max-width:360px; }
        .form-header { margin-bottom:2.5rem; }
        .form-title { font-family:'Playfair Display',serif; font-size:2rem; font-weight:700; color:#0f172a; margin-bottom:.4rem; }
        .form-sub { color:#64748b; font-size:.9rem; }

        .field { margin-bottom:1.25rem; }
        .field label { display:block; font-size:.85rem; font-weight:600; color:#374151; margin-bottom:.5rem; letter-spacing:.02em; }
        .field input {
          width:100%; padding:.8rem 1rem; border:1.5px solid #e5e7eb;
          border-radius:10px; font-size:.95rem; font-family:'DM Sans',sans-serif;
          transition:border-color .2s, box-shadow .2s; outline:none; color:#0f172a;
        }
        .field input:focus { border-color:#f97316; box-shadow:0 0 0 3px rgba(249,115,22,.1); }
        .field input::placeholder { color:#9ca3af; }

        .btn-login {
          width:100%; padding:.9rem; background:linear-gradient(135deg,#f97316,#ec4899);
          color:#fff; border:none; border-radius:10px; font-size:1rem; font-weight:600;
          cursor:pointer; font-family:'DM Sans',sans-serif;
          transition:transform .2s, box-shadow .2s, opacity .2s;
          box-shadow:0 4px 20px rgba(249,115,22,.35); margin-top:.5rem;
        }
        .btn-login:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 8px 28px rgba(249,115,22,.45); }
        .btn-login:disabled { opacity:.7; cursor:not-allowed; }

        .error-box { background:#fef2f2; border:1px solid #fecaca; color:#dc2626; padding:.75rem 1rem; border-radius:8px; font-size:.875rem; margin-bottom:1rem; display:flex; align-items:center; gap:.5rem; }

        .divider { display:flex; align-items:center; gap:1rem; margin:1.5rem 0; }
        .divider-line { flex:1; height:1px; background:#f1f5f9; }
        .divider-text { color:#94a3b8; font-size:.8rem; white-space:nowrap; }

        .register-link { text-align:center; font-size:.875rem; color:#64748b; }
        .register-link a { color:#f97316; font-weight:600; text-decoration:none; }
        .register-link a:hover { text-decoration:underline; }

        .role-pills { display:flex; gap:.5rem; margin-bottom:2rem; }
        .role-pill { flex:1; padding:.5rem; border-radius:8px; border:1px solid #f1f5f9; text-align:center; font-size:.78rem; color:#64748b; }
        .role-pill span { display:block; font-size:1.2rem; margin-bottom:.2rem; }

        @media(max-width:768px){.login-left{display:none}.login-right{width:100%}}
      `}</style>

      {/* Panel izquierdo */}
      <div className="login-left">
        <div className="blob-l1"/><div className="blob-l2"/>
        <div className="login-brand">
          <span className="brand-icon">🏠</span>
          <div className="brand-name">Inmo<br/><span>Plataforma</span></div>
          <p className="brand-desc">
            La plataforma inmobiliaria más completa de Colombia. Conectamos sueños con hogares.
          </p>
          <div className="login-features">
            {[
              ['#fef3c7','🏡','Gestión completa de propiedades'],
              ['#dbeafe','🔍','Búsqueda avanzada con filtros'],
              ['#f0fdf4','💬','Contacto directo agente-cliente'],
              ['#fdf4ff','📊','Reportes de negocio en tiempo real'],
            ].map(([bg,icon,text])=>(
              <div key={text} className="feat-item">
                <div className="feat-icon" style={{ background:bg }}>{icon}</div>
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panel derecho */}
      <div className="login-right">
        <div className="login-form-wrap">
          <div className="form-header">
            <div className="form-title">Bienvenido 👋</div>
            <div className="form-sub">Ingresa tus credenciales para continuar</div>
          </div>

          <div className="role-pills">
            {[['👤','Cliente'],['🏢','Agente'],['⚙️','Admin']].map(([i,l])=>(
              <div key={l} className="role-pill"><span>{i}</span>{l}</div>
            ))}
          </div>

          <form onSubmit={submit}>
            {error && (
              <div className="error-box">
                <span>⚠️</span> {error}
              </div>
            )}
            <div className="field">
              <label>Correo electrónico</label>
              <input type="email" name="email" value={form.email}
                     onChange={handle} placeholder="tu@email.com" required />
            </div>
            <div className="field">
              <label>Contraseña</label>
              <input type="password" name="password" value={form.password}
                     onChange={handle} placeholder="••••••••" required />
            </div>
            <button className="btn-login" disabled={loading}>
              {loading ? '⏳ Ingresando...' : '→ Ingresar'}
            </button>
          </form>

          <div className="divider">
            <div className="divider-line"/>
            <span className="divider-text">¿No tienes cuenta?</span>
            <div className="divider-line"/>
          </div>

          <div className="register-link">
            <Link to="/register">Crear cuenta gratis →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

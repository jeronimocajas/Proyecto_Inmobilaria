import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const s = {
  nav:   { background:'#1e3a5f', color:'#fff', padding:'.8rem 0', position:'sticky', top:0, zIndex:100 },
  inner: { display:'flex', alignItems:'center', justifyContent:'space-between' },
  brand: { fontSize:'1.25rem', fontWeight:700, color:'#fff' },
  links: { display:'flex', gap:'1rem', alignItems:'center' },
  link:  { color:'#cbd5e1', fontSize:'.9rem' },
  roleAgent: { background:'#2563eb', borderRadius:99, padding:'.2rem .7rem', fontSize:'.78rem' },
  roleAdmin: { background:'#7c3aed', borderRadius:99, padding:'.2rem .7rem', fontSize:'.78rem' },
  roleClient:{ background:'#0891b2', borderRadius:99, padding:'.2rem .7rem', fontSize:'.78rem' },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const handleLogout = () => { logout(); nav('/login'); };

  const roleStyle = user?.role === 'admin' ? s.roleAdmin
                  : user?.role === 'agente' ? s.roleAgent
                  : s.roleClient;

  return (
    <nav style={s.nav}>
      <div className="container" style={s.inner}>
        <Link to="/" style={s.brand}>🏠 InmoPlataforma</Link>
        <div style={s.links}>
          <Link to="/search" style={s.link}>Buscar</Link>
          {user ? (
            <>
              {user.role === 'admin' && (
                <>
                  <Link to="/admin"     style={{...s.link, color:'#c4b5fd'}}>⚙️ Admin</Link>
                  <Link to="/dashboard" style={s.link}>Panel</Link>
                  <Link to="/reports"   style={s.link}>Reportes</Link>
                </>
              )}
              {user.role === 'agente' && (
                <>
                  <Link to="/dashboard" style={s.link}>Panel</Link>
                  <Link to="/reports"   style={s.link}>Reportes</Link>
                </>
              )}
              <span style={roleStyle}>{user.role}</span>
              <span style={{...s.link, fontSize:'.85rem'}}>{user.full_name}</span>
              <button className="btn btn-outline"
                      style={{color:'#fff',borderColor:'#fff',padding:'.3rem .8rem',fontSize:'.85rem'}}
                      onClick={handleLogout}>Salir</button>
            </>
          ) : (
            <>
              <Link to="/login"    style={s.link}>Ingresar</Link>
              <Link to="/register" className="btn btn-primary"
                    style={{padding:'.3rem .8rem',fontSize:'.85rem'}}>Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

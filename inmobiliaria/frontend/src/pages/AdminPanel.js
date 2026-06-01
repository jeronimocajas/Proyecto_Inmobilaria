import React, { useState, useEffect } from 'react';
import { getProperties, deleteProperty, changeStatus } from '../services/api';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

export default function AdminPanel() {
  const { user } = useAuth();
  const [tab, setTab]     = useState('overview');
  const [props, setProps] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProps = () => getProperties({ limit: 200 }).then(r => setProps(r.data.items || []));
  const loadStats = async () => {
    try { const r = await API.get('/reports/summary'); setStats(r.data); } catch(e) {}
  };

  useEffect(() => {
    Promise.all([loadProps(), loadStats()]).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta propiedad?')) return;
    await deleteProperty(id); loadProps();
  };

  const handleStatus = async (id, status) => {
    await changeStatus(id, status); loadProps();
  };

  const vendidas    = props.filter(p => p.status === 'vendido').length;
  const alquiladas  = props.filter(p => p.status === 'alquilado').length;
  const disponibles = props.filter(p => p.status === 'disponible').length;

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'80vh' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>⚙️</div>
        <p style={{ color:'#64748b' }}>Cargando panel de administración...</p>
      </div>
    </div>
  );

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:'#05050a', minHeight:'100vh' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&family=Space+Mono:wght@400;700&display=swap');

        .admin-header {
          background: linear-gradient(135deg, #0f0f1a 0%, #1a0a2e 50%, #0f0f1a 100%);
          border-bottom: 1px solid rgba(139,92,246,.2);
          padding: 2rem;
          position: relative;
          overflow: hidden;
        }

        .admin-header::before {
          content: '';
          position: absolute;
          top: -50%;  left: -50%;
          width: 200%; height: 200%;
          background: radial-gradient(ellipse at 70% 50%, rgba(139,92,246,.12) 0%, transparent 60%);
          pointer-events: none;
        }

        .admin-title {
          font-family: 'Space Mono', monospace;
          font-size: 1.6rem;
          font-weight: 700;
          color: #fff;
          display: flex;
          align-items: center;
          gap: .75rem;
        }

        .admin-badge {
          background: linear-gradient(135deg, #7c3aed, #4f46e5);
          color: #fff;
          padding: .3rem .9rem;
          border-radius: 6px;
          font-size: .75rem;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          font-family: 'Space Mono', monospace;
        }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px,1fr));
          gap: 1rem;
          padding: 2rem;
        }

        .kpi-card {
          background: rgba(255,255,255,.04);
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 14px;
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
          transition: border-color .2s, transform .2s;
        }
        .kpi-card:hover {
          border-color: rgba(139,92,246,.4);
          transform: translateY(-2px);
        }

        .kpi-card::after {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
        }

        .kpi-purple::after { background: linear-gradient(90deg,#7c3aed,#4f46e5); }
        .kpi-green::after  { background: linear-gradient(90deg,#10b981,#059669); }
        .kpi-red::after    { background: linear-gradient(90deg,#ef4444,#dc2626); }
        .kpi-amber::after  { background: linear-gradient(90deg,#f59e0b,#d97706); }
        .kpi-blue::after   { background: linear-gradient(90deg,#3b82f6,#2563eb); }

        .kpi-num {
          font-family: 'Space Mono', monospace;
          font-size: 2.2rem;
          font-weight: 700;
          color: #fff;
          line-height: 1;
          margin-bottom: .4rem;
        }

        .kpi-label {
          font-size: .78rem;
          color: rgba(255,255,255,.4);
          text-transform: uppercase;
          letter-spacing: .08em;
        }

        .admin-tabs {
          display: flex;
          gap: .5rem;
          padding: 0 2rem 1.5rem;
          border-bottom: 1px solid rgba(255,255,255,.06);
        }

        .admin-tab {
          background: transparent;
          border: 1px solid rgba(255,255,255,.1);
          color: rgba(255,255,255,.5);
          padding: .5rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
          font-size: .88rem;
          font-weight: 500;
          transition: all .2s;
          font-family: 'DM Sans', sans-serif;
        }
        .admin-tab:hover {
          border-color: rgba(139,92,246,.5);
          color: rgba(255,255,255,.8);
        }
        .admin-tab.active {
          background: linear-gradient(135deg,#7c3aed,#4f46e5);
          border-color: transparent;
          color: #fff;
        }

        .admin-content { padding: 2rem; }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          background: rgba(255,255,255,.03);
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.07);
        }

        .data-table th {
          padding: .9rem 1.2rem;
          text-align: left;
          font-size: .75rem;
          font-weight: 600;
          color: rgba(255,255,255,.35);
          text-transform: uppercase;
          letter-spacing: .08em;
          background: rgba(255,255,255,.03);
          border-bottom: 1px solid rgba(255,255,255,.07);
          font-family: 'Space Mono', monospace;
        }

        .data-table td {
          padding: .85rem 1.2rem;
          font-size: .875rem;
          color: rgba(255,255,255,.75);
          border-bottom: 1px solid rgba(255,255,255,.04);
        }

        .data-table tr:hover td {
          background: rgba(139,92,246,.05);
        }

        .data-table tr:last-child td { border-bottom: none; }

        .pill {
          display: inline-block;
          padding: .2rem .7rem;
          border-radius: 99px;
          font-size: .75rem;
          font-weight: 600;
        }

        .pill-green  { background:rgba(16,185,129,.15); color:#34d399; }
        .pill-red    { background:rgba(239,68,68,.15);  color:#f87171; }
        .pill-amber  { background:rgba(245,158,11,.15); color:#fbbf24; }
        .pill-blue   { background:rgba(59,130,246,.15); color:#60a5fa; }
        .pill-purple { background:rgba(139,92,246,.15); color:#a78bfa; }

        .action-btn {
          background: transparent;
          border: 1px solid rgba(255,255,255,.12);
          color: rgba(255,255,255,.6);
          padding: .25rem .6rem;
          border-radius: 6px;
          font-size: .75rem;
          cursor: pointer;
          transition: all .15s;
          font-family: 'DM Sans', sans-serif;
        }
        .action-btn:hover { background:rgba(255,255,255,.08); color:#fff; }
        .action-btn.danger:hover { background:rgba(239,68,68,.2); border-color:rgba(239,68,68,.4); color:#f87171; }
        .action-btn.success:hover { background:rgba(16,185,129,.2); border-color:rgba(16,185,129,.4); color:#34d399; }

        .stat-section {
          background: rgba(255,255,255,.03);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 14px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .stat-section h3 {
          font-family: 'Space Mono', monospace;
          font-size: .9rem;
          color: rgba(255,255,255,.5);
          text-transform: uppercase;
          letter-spacing: .1em;
          margin-bottom: 1.25rem;
        }

        .revenue-grid {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 1rem;
        }

        .revenue-item {
          text-align: center;
          padding: 1.25rem;
          background: rgba(255,255,255,.03);
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.06);
        }

        .revenue-val {
          font-family: 'Space Mono', monospace;
          font-size: 1.3rem;
          font-weight: 700;
          color: #fff;
          margin-bottom: .3rem;
        }

        .revenue-label {
          font-size: .75rem;
          color: rgba(255,255,255,.35);
          text-transform: uppercase;
          letter-spacing: .06em;
        }

        .city-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill,minmax(120px,1fr));
          gap: .75rem;
        }

        .city-item {
          background: rgba(139,92,246,.08);
          border: 1px solid rgba(139,92,246,.2);
          border-radius: 10px;
          padding: 1rem;
          text-align: center;
        }

        .city-num {
          font-family: 'Space Mono', monospace;
          font-size: 1.5rem;
          font-weight: 700;
          color: #a78bfa;
        }

        .city-name {
          font-size: .78rem;
          color: rgba(255,255,255,.4);
          margin-top: .3rem;
        }
      `}</style>

      {/* Header */}
      <div className="admin-header">
        <div style={{ maxWidth:1200, margin:'0 auto', position:'relative', zIndex:1 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div className="admin-title">
                <span>⚙️</span>
                Panel de Administración
                <span className="admin-badge">ADMIN</span>
              </div>
              <p style={{ color:'rgba(255,255,255,.4)', fontSize:'.875rem', marginTop:'.4rem',
                          fontFamily:"'Space Mono',monospace" }}>
                {user?.email} · Acceso total al sistema
              </p>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:'.75rem',
                            color:'rgba(255,255,255,.3)' }}>
                {new Date().toLocaleDateString('es-CO', { weekday:'long', year:'numeric',
                                                          month:'long', day:'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div style={{ maxWidth:1200, margin:'0 auto' }}>
        <div className="kpi-grid">
          <div className="kpi-card kpi-purple">
            <div className="kpi-num">{props.length}</div>
            <div className="kpi-label">Total propiedades</div>
          </div>
          <div className="kpi-card kpi-green">
            <div className="kpi-num">{disponibles}</div>
            <div className="kpi-label">Disponibles</div>
          </div>
          <div className="kpi-card kpi-red">
            <div className="kpi-num">{vendidas}</div>
            <div className="kpi-label">Vendidas</div>
          </div>
          <div className="kpi-card kpi-amber">
            <div className="kpi-num">{alquiladas}</div>
            <div className="kpi-label">Alquiladas</div>
          </div>
          {stats && (
            <div className="kpi-card kpi-blue">
              <div className="kpi-num" style={{ fontSize:'1.4rem' }}>
                ${(stats.revenue?.total || 0).toLocaleString()}
              </div>
              <div className="kpi-label">Ingresos totales</div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {[['overview','📊 Resumen'],['props','🏠 Propiedades'],['stats','📈 Estadísticas']].map(([id,label])=>(
            <button key={id} className={`admin-tab${tab===id?' active':''}`} onClick={()=>setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        <div className="admin-content">

          {/* Tab: Overview */}
          {tab === 'overview' && (
            <div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
                {/* Distribución por tipo */}
                {stats && Object.keys(stats.by_type||{}).length > 0 && (
                  <div className="stat-section">
                    <h3>Por tipo de propiedad</h3>
                    {Object.entries(stats.by_type).map(([tipo,datos])=>(
                      <div key={tipo} style={{ display:'flex', justifyContent:'space-between',
                                               alignItems:'center', marginBottom:'.75rem' }}>
                        <span style={{ color:'rgba(255,255,255,.7)', textTransform:'capitalize',
                                       fontSize:'.9rem' }}>{tipo}</span>
                        <div style={{ display:'flex', gap:'.5rem', alignItems:'center' }}>
                          <div style={{ width:100, height:6, background:'rgba(255,255,255,.08)',
                                        borderRadius:99, overflow:'hidden' }}>
                            <div style={{ width:`${(datos.total/props.length)*100}%`,
                                          height:'100%', background:'linear-gradient(90deg,#7c3aed,#4f46e5)',
                                          borderRadius:99 }}/>
                          </div>
                          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:'.8rem',
                                         color:'#a78bfa', minWidth:20 }}>{datos.total}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Por ciudad */}
                {stats && Object.keys(stats.by_city||{}).length > 0 && (
                  <div className="stat-section">
                    <h3>Por ciudad</h3>
                    <div className="city-grid">
                      {Object.entries(stats.by_city).slice(0,6).map(([ciudad,total])=>(
                        <div key={ciudad} className="city-item">
                          <div className="city-num">{total}</div>
                          <div className="city-name">{ciudad}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Últimas propiedades */}
              <div className="stat-section">
                <h3>Últimas propiedades registradas</h3>
                <div style={{ overflowX:'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr><th>Título</th><th>Ciudad</th><th>Precio</th><th>Estado</th></tr>
                    </thead>
                    <tbody>
                      {props.slice(0,5).map(p=>(
                        <tr key={p.id}>
                          <td style={{ color:'#fff', fontWeight:500 }}>{p.title}</td>
                          <td>{p.city||'—'}</td>
                          <td style={{ fontFamily:"'Space Mono',monospace", color:'#a78bfa' }}>
                            ${p.price?.toLocaleString()}
                          </td>
                          <td>
                            <span className={`pill ${p.status==='disponible'?'pill-green':p.status==='vendido'?'pill-red':'pill-amber'}`}>
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Propiedades */}
          {tab === 'props' && (
            <div style={{ overflowX:'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Título</th><th>Ciudad</th><th>Precio</th>
                    <th>Tipo</th><th>Transacción</th><th>Estado</th><th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {props.map(p=>(
                    <tr key={p.id}>
                      <td style={{ color:'#fff', fontWeight:500 }}>{p.title}</td>
                      <td>{p.city||'—'}</td>
                      <td style={{ fontFamily:"'Space Mono',monospace", color:'#a78bfa' }}>
                        ${p.price?.toLocaleString()}
                      </td>
                      <td><span className="pill pill-purple">{p.property_type}</span></td>
                      <td><span className={`pill ${p.transaction==='venta'?'pill-blue':'pill-amber'}`}>{p.transaction}</span></td>
                      <td>
                        <span className={`pill ${p.status==='disponible'?'pill-green':p.status==='vendido'?'pill-red':'pill-amber'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display:'flex', gap:'.3rem', flexWrap:'wrap' }}>
                          {p.status!=='vendido'    && <button className="action-btn success" onClick={()=>handleStatus(p.id,'vendido')}>Vendida</button>}
                          {p.status!=='alquilado'  && <button className="action-btn success" onClick={()=>handleStatus(p.id,'alquilado')}>Alquilada</button>}
                          {p.status!=='disponible' && <button className="action-btn" onClick={()=>handleStatus(p.id,'disponible')}>Disponible</button>}
                          <button className="action-btn danger" onClick={()=>handleDelete(p.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {props.length===0 && (
                    <tr><td colSpan={7} style={{ textAlign:'center', padding:'3rem', color:'rgba(255,255,255,.3)' }}>
                      No hay propiedades registradas
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab: Estadísticas */}
          {tab === 'stats' && stats && (
            <div>
              <div className="stat-section">
                <h3>Ingresos estimados</h3>
                <div className="revenue-grid">
                  {[['Por ventas',stats.revenue?.ventas,'#f87171'],
                    ['Por alquileres',stats.revenue?.alquileres,'#fbbf24'],
                    ['Total',stats.revenue?.total,'#a78bfa']].map(([l,v,c])=>(
                    <div key={l} className="revenue-item">
                      <div className="revenue-val" style={{ color:c }}>${(v||0).toLocaleString()}</div>
                      <div className="revenue-label">{l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="stat-section">
                <h3>Transacciones cerradas</h3>
                <div style={{ overflowX:'auto' }}>
                  <table className="data-table">
                    <thead><tr><th>Propiedad</th><th>Tipo</th><th>Estado</th><th>Precio</th></tr></thead>
                    <tbody>
                      {(stats.transactions||[]).map(t=>(
                        <tr key={t.id}>
                          <td style={{ color:'#fff' }}>{t.title}</td>
                          <td><span className={`pill ${t.type==='venta'?'pill-blue':'pill-amber'}`}>{t.type}</span></td>
                          <td><span className={`pill ${t.status==='vendido'?'pill-red':'pill-amber'}`}>{t.status}</span></td>
                          <td style={{ fontFamily:"'Space Mono',monospace", color:'#a78bfa' }}>${t.price?.toLocaleString()}</td>
                        </tr>
                      ))}
                      {(!stats.transactions||stats.transactions.length===0) && (
                        <tr><td colSpan={4} style={{ textAlign:'center', color:'rgba(255,255,255,.3)', padding:'2rem' }}>
                          Sin transacciones cerradas aún
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

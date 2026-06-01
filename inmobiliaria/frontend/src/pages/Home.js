import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getProperties } from '../services/api';
import PropertyCard from '../components/PropertyCard';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function Home() {
  const [props,     setProps]     = useState([]);
  const [heroProps, setHeroProps] = useState([]);
  const [current,   setCurrent]   = useState(0);
  const [loading,   setLoading]   = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    getProperties({ limit: 6 })
      .then(r => {
        const items = r.data.items || [];
        setProps(items);
        setHeroProps(items);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Auto-avance cada 3 segundos
  useEffect(() => {
    if (heroProps.length <= 1) return;
    timerRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % heroProps.length);
    }, 3000);
    return () => clearInterval(timerRef.current);
  }, [heroProps.length]);

  const goTo = (idx) => {
    clearInterval(timerRef.current);
    setCurrent(idx);
    timerRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % heroProps.length);
    }, 3000);
  };

  const prev = () => goTo((current - 1 + heroProps.length) % heroProps.length);
  const next = () => goTo((current + 1) % heroProps.length);

  const prop = heroProps[current];

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&family=Playfair+Display:wght@700;900&display=swap');
        .hero-section{min-height:92vh;background:#0a0a0f;position:relative;overflow:hidden;display:flex;align-items:center}
        .hero-bg-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:60px 60px}
        .hero-blob-1{position:absolute;width:600px;height:600px;background:radial-gradient(circle,rgba(234,88,12,.35) 0%,transparent 70%);top:-100px;right:-100px;border-radius:50%;filter:blur(60px);animation:blobFloat 8s ease-in-out infinite}
        .hero-blob-2{position:absolute;width:400px;height:400px;background:radial-gradient(circle,rgba(124,58,237,.3) 0%,transparent 70%);bottom:-50px;left:100px;border-radius:50%;filter:blur(50px);animation:blobFloat 10s ease-in-out infinite reverse}
        @keyframes blobFloat{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30px,-20px) scale(1.05)}66%{transform:translate(-20px,10px) scale(.95)}}
        .hero-content{position:relative;z-index:2;max-width:1200px;margin:0 auto;padding:0 2rem;display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center}
        .hero-tag{display:inline-flex;align-items:center;gap:.5rem;background:rgba(234,88,12,.15);border:1px solid rgba(234,88,12,.4);color:#fb923c;padding:.4rem 1rem;border-radius:99px;font-size:.8rem;font-weight:500;letter-spacing:.05em;text-transform:uppercase;margin-bottom:1.5rem;animation:fadeInUp .6s ease both}
        .hero-title{font-family:'Playfair Display',serif;font-size:clamp(3rem,5vw,5rem);font-weight:900;color:#fff;line-height:1.05;margin-bottom:1.5rem;animation:fadeInUp .6s .1s ease both}
        .hero-title span{background:linear-gradient(135deg,#f97316,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
        .hero-desc{color:rgba(255,255,255,.55);font-size:1.1rem;line-height:1.8;margin-bottom:2.5rem;animation:fadeInUp .6s .2s ease both}
        .hero-cta{display:flex;gap:1rem;animation:fadeInUp .6s .3s ease both}
        .btn-fire{background:linear-gradient(135deg,#f97316,#ec4899);color:#fff;border:none;padding:.85rem 2rem;border-radius:8px;font-size:1rem;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:.5rem;transition:transform .2s,box-shadow .2s;box-shadow:0 4px 20px rgba(249,115,22,.4)}
        .btn-fire:hover{transform:translateY(-2px);box-shadow:0 8px 30px rgba(249,115,22,.5)}
        .btn-ghost{background:rgba(255,255,255,.07);color:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.15);padding:.85rem 2rem;border-radius:8px;font-size:1rem;font-weight:500;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:.5rem;transition:background .2s,border-color .2s;backdrop-filter:blur(10px)}
        .btn-ghost:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.3)}
        .hero-stats{display:flex;gap:2rem;margin-top:3rem;animation:fadeInUp .6s .4s ease both}
        .stat-num{font-family:'Playfair Display',serif;font-size:2rem;font-weight:700;color:#fff;line-height:1}
        .stat-label{font-size:.8rem;color:rgba(255,255,255,.4);text-transform:uppercase;letter-spacing:.08em;margin-top:.2rem}

        /* Carrusel */
        .carousel-wrapper{position:relative;animation:fadeInRight .8s .2s ease both}
        .carousel-card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:1.5rem;backdrop-filter:blur(20px);transition:opacity .5s,transform .5s}
        .carousel-img{width:100%;height:200px;border-radius:12px;overflow:hidden;margin-bottom:1rem;background:linear-gradient(135deg,#1e293b,#334155);display:flex;align-items:center;justify-content:center;font-size:4rem}
        .carousel-price{font-family:'Playfair Display',serif;font-size:1.6rem;color:#fff;font-weight:700}
        .carousel-loc{color:rgba(255,255,255,.5);font-size:.85rem;margin-top:.3rem}
        .carousel-tags{display:flex;gap:.4rem;margin-top:.75rem;flex-wrap:wrap}
        .carousel-tag{background:rgba(249,115,22,.15);color:#fb923c;padding:.2rem .65rem;border-radius:99px;font-size:.75rem}
        .carousel-tag-green{background:rgba(16,185,129,.15);color:#34d399;padding:.2rem .65rem;border-radius:99px;font-size:.75rem}

        /* Controles */
        .carousel-controls{display:flex;align-items:center;justify-content:space-between;margin-top:1rem}
        .carousel-btn{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15);color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:1rem;transition:background .2s;flex-shrink:0}
        .carousel-btn:hover{background:rgba(249,115,22,.3);border-color:rgba(249,115,22,.5)}
        .carousel-dots{display:flex;gap:.5rem;align-items:center}
        .dot{width:8px;height:8px;border-radius:99px;background:rgba(255,255,255,.2);cursor:pointer;transition:all .3s}
        .dot.active{background:#f97316;width:24px}

        .floating-badge{position:absolute;background:linear-gradient(135deg,#f97316,#ec4899);color:#fff;padding:.45rem .9rem;border-radius:8px;font-size:.78rem;font-weight:600;animation:floatBadge 3s ease-in-out infinite;box-shadow:0 8px 24px rgba(249,115,22,.4);z-index:10}
        @keyframes floatBadge{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes fadeInUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeInRight{from{opacity:0;transform:translateX(32px)}to{opacity:1;transform:translateX(0)}}

        .section-title{font-family:'Playfair Display',serif;font-size:2.5rem;font-weight:700;color:#0a0a0f;margin-bottom:.5rem}
        .section-sub{color:#64748b;font-size:1rem;margin-bottom:2.5rem}
        .features-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1.5rem;margin-bottom:5rem}
        .feature-card{background:#fff;border:1px solid #f1f5f9;border-radius:16px;padding:1.75rem;transition:transform .25s,box-shadow .25s}
        .feature-card:hover{transform:translateY(-4px);box-shadow:0 12px 40px rgba(0,0,0,.08)}
        .feature-icon{width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:1.4rem;margin-bottom:1rem}
        .feature-title{font-size:1rem;font-weight:600;color:#0f172a;margin-bottom:.4rem}
        .feature-desc{font-size:.875rem;color:#64748b;line-height:1.6}
        .props-section{background:#f8fafc;padding:5rem 0}
        @media(max-width:768px){.hero-content{grid-template-columns:1fr}.carousel-wrapper{display:none}}
      `}</style>

      {/* HERO */}
      <section className="hero-section">
        <div className="hero-bg-grid"/>
        <div className="hero-blob-1"/>
        <div className="hero-blob-2"/>
        <div className="hero-content">
          {/* Texto izquierda */}
          <div>
            <div className="hero-tag"><span>🔥</span> Plataforma #1 en Colombia</div>
            <h1 className="hero-title">
              Encuentra tu<br/>propiedad<br/><span>perfecta</span>
            </h1>
            <p className="hero-desc">
              Casas, apartamentos y locales en venta y alquiler.
              Conectamos agentes y compradores en una sola plataforma inteligente.
            </p>
            <div className="hero-cta">
              <Link to="/search" className="btn-fire">🔍 Buscar propiedades</Link>
              <Link to="/register" className="btn-ghost">Publicar inmueble →</Link>
            </div>
            <div className="hero-stats">
              <div><div className="stat-num">{props.length || '—'}</div><div className="stat-label">Propiedades</div></div>
              <div><div className="stat-num">98%</div><div className="stat-label">Satisfacción</div></div>
              <div><div className="stat-num">24/7</div><div className="stat-label">Disponible</div></div>
            </div>
          </div>

          {/* Carrusel derecha */}
          <div className="carousel-wrapper">
            {heroProps.length > 0 && prop ? (
              <>
                <div className="floating-badge" style={{ top:-16, right:16 }}>
                  ✅ {prop.status}
                </div>
                <Link to={`/property/${prop.id}`} className="carousel-card"
                      style={{ display:'block', textDecoration:'none' }}>
                  <div className="carousel-img">
                    {prop.images?.[0]
                      ? <img src={prop.images[0].startsWith('http') ? prop.images[0] : `${API_URL}${prop.images[0]}`}
                             alt={prop.title}
                             style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                      : <span>🏡</span>
                    }
                  </div>
                  <div className="carousel-price">${prop.price?.toLocaleString()}</div>
                  <div className="carousel-loc">📍 {prop.city || prop.location}</div>
                  <div style={{ color:'rgba(255,255,255,.7)', fontSize:'.9rem', marginTop:'.4rem',
                                fontWeight:500, whiteSpace:'nowrap', overflow:'hidden',
                                textOverflow:'ellipsis' }}>{prop.title}</div>
                  <div className="carousel-tags">
                    {prop.bedrooms  > 0 && <span className="carousel-tag">{prop.bedrooms} hab</span>}
                    {prop.bathrooms > 0 && <span className="carousel-tag">{prop.bathrooms} baños</span>}
                    {prop.area_m2       && <span className="carousel-tag">{prop.area_m2}m²</span>}
                    <span className="carousel-tag-green">{prop.transaction}</span>
                  </div>
                </Link>

                {/* Controles */}
                {heroProps.length > 1 && (
                  <div className="carousel-controls">
                    <button className="carousel-btn" onClick={prev}>‹</button>
                    <div className="carousel-dots">
                      {heroProps.map((_,i) => (
                        <div key={i} className={`dot${i===current?' active':''}`} onClick={()=>goTo(i)}/>
                      ))}
                    </div>
                    <button className="carousel-btn" onClick={next}>›</button>
                  </div>
                )}
                <p style={{ color:'rgba(255,255,255,.25)', fontSize:'.75rem', textAlign:'center',
                            marginTop:'.5rem' }}>
                  {current + 1} / {heroProps.length} propiedades disponibles
                </p>
              </>
            ) : (
              <div className="carousel-card" style={{ textAlign:'center', padding:'3rem' }}>
                <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🏡</div>
                <p style={{ color:'rgba(255,255,255,.4)', fontSize:'.9rem' }}>
                  Sé el primero en publicar
                </p>
                <Link to="/register" style={{ color:'#fb923c', fontSize:'.85rem' }}>
                  Registrarme como agente →
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding:'5rem 0', background:'#fff' }}>
        <div className="container">
          <div style={{ textAlign:'center', marginBottom:'3rem' }}>
            <h2 className="section-title">Todo lo que necesitas</h2>
            <p className="section-sub">Una plataforma completa para agentes y compradores</p>
          </div>
          <div className="features-grid">
            {[
              { icon:'🏠', bg:'#fef3c7', title:'Gestión de anuncios',  desc:'Publica y administra propiedades con fotos, precios y ubicación en segundos.' },
              { icon:'🔍', bg:'#dbeafe', title:'Búsqueda inteligente', desc:'Filtra por precio, ciudad, tipo y habitaciones. Resultados en menos de 2 segundos.' },
              { icon:'💬', bg:'#f0fdf4', title:'Contacto directo',     desc:'Conecta clientes con agentes en tiempo real. Historial completo de consultas.' },
              { icon:'📊', bg:'#fdf4ff', title:'Reportes de negocio',  desc:'Analiza ventas y alquileres con reportes exportables por rango de fechas.' },
            ].map(f => (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon" style={{ background:f.bg }}>{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROPIEDADES RECIENTES */}
      <section className="props-section">
        <div className="container">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:'2rem' }}>
            <div>
              <h2 className="section-title">Propiedades recientes</h2>
              <p className="section-sub" style={{ marginBottom:0 }}>Las últimas publicaciones disponibles</p>
            </div>
            <Link to="/search" style={{ color:'#f97316', fontWeight:600, fontSize:'.9rem', textDecoration:'none' }}>Ver todas →</Link>
          </div>
          {loading ? <p style={{ color:'#64748b' }}>Cargando...</p>
            : props.length === 0 ? <p style={{ color:'#64748b' }}>No hay propiedades disponibles aún.</p>
            : <div className="grid-3">{props.map(p => <PropertyCard key={p.id} prop={p}/>)}</div>
          }
        </div>
      </section>

      {/* CTA FINAL */}
      <section style={{ background:'#0a0a0f', padding:'5rem 0', textAlign:'center', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at center,rgba(249,115,22,.15) 0%,transparent 70%)' }}/>
        <div className="container" style={{ position:'relative', zIndex:1 }}>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'2.5rem', color:'#fff', marginBottom:'1rem' }}>
            ¿Listo para encontrar tu hogar?
          </h2>
          <p style={{ color:'rgba(255,255,255,.5)', marginBottom:'2rem', fontSize:'1.05rem' }}>
            Regístrate gratis y accede a cientos de propiedades
          </p>
          <Link to="/register" className="btn-fire" style={{ fontSize:'1.05rem', padding:'1rem 2.5rem' }}>
            Comenzar ahora 🚀
          </Link>
        </div>
      </section>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getProperty, createInquiry } from '../services/api';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [prop,    setProp]    = useState(null);
  const [imgIdx,  setImgIdx]  = useState(0);
  const [showForm,setShowForm]= useState(false);
  const [message, setMessage] = useState('');
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProperty(id).then(r => setProp(r.data)).finally(() => setLoading(false));
  }, [id]);

  const handleContact = async (e) => {
    e.preventDefault();
    if (!user) return alert('Debes iniciar sesión para contactar al agente');
    try {
      await createInquiry({
        property_id:  prop.id,
        agent_id:     prop.agent_id,
        message,
        client_name:  user.full_name,
        client_email: user.email,
      });
      setSent(true);
    } catch (err) {
      alert('Error al enviar el mensaje');
    }
  };

  if (loading) return <div style={{ padding:'4rem', textAlign:'center' }}>Cargando...</div>;
  if (!prop)   return <div style={{ padding:'4rem', textAlign:'center' }}>Propiedad no encontrada</div>;

  const images = prop.images || [];

  return (
    <div className="page container" style={{ maxWidth:900 }}>
      {/* Galería */}
      <div style={{ marginBottom:'2rem' }}>
        {images.length > 0 ? (
          <div>
            <img src={images[imgIdx].startsWith('http') ? images[imgIdx] : `${API_URL}${images[imgIdx]}`}
                 alt={prop.title}
                 style={{ width:'100%', height:400, objectFit:'cover', borderRadius:10 }} />
            {images.length > 1 && (
              <div style={{ display:'flex', gap:'.5rem', marginTop:'.5rem', overflowX:'auto' }}>
                {images.map((img,i) => (
                  <img key={i}
                       src={img.startsWith('http') ? img : `${API_URL}${img}`}
                       alt={i}
                       onClick={() => setImgIdx(i)}
                       style={{ width:80, height:60, objectFit:'cover', borderRadius:6,
                                cursor:'pointer', border: i===imgIdx ? '2px solid #2563eb' : 'none' }} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ height:300, background:'#e2e8f0', borderRadius:10,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:'5rem', color:'#94a3b8' }}>🏠</div>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:'2rem' }}>
        {/* Info */}
        <div>
          <div style={{ display:'flex', gap:'.5rem', marginBottom:'.75rem' }}>
            <span className="badge badge-blue">{prop.transaction}</span>
            <span className={`badge ${prop.status==='disponible'?'badge-green':prop.status==='vendido'?'badge-red':'badge-yellow'}`}>
              {prop.status}
            </span>
            <span className="badge" style={{ background:'#f1f5f9', color:'#475569' }}>{prop.property_type}</span>
          </div>
          <h1 style={{ fontSize:'1.75rem', marginBottom:'.5rem' }}>{prop.title}</h1>
          <p style={{ color:'#64748b', marginBottom:'1rem' }}>📍 {prop.location}{prop.city ? `, ${prop.city}` : ''}</p>

          <h2 style={{ color:'#2563eb', fontSize:'1.8rem', marginBottom:'1.5rem' }}>
            ${prop.price?.toLocaleString()}
          </h2>

          {/* Características */}
          <div className="card" style={{ padding:'1rem', marginBottom:'1.5rem' }}>
            <h3 style={{ marginBottom:'.75rem' }}>Características</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'.75rem' }}>
              {[
                ['🛏', 'Habitaciones', prop.bedrooms],
                ['🚿', 'Baños',       prop.bathrooms],
                ['📐', 'Área',        prop.area_m2 ? `${prop.area_m2} m²` : '—'],
              ].map(([icon,label,val]) => (
                <div key={label} style={{ textAlign:'center', padding:'.75rem',
                                          background:'#f8fafc', borderRadius:8 }}>
                  <div style={{ fontSize:'1.5rem' }}>{icon}</div>
                  <div style={{ fontSize:'.8rem', color:'#64748b' }}>{label}</div>
                  <div style={{ fontWeight:600 }}>{val ?? '—'}</div>
                </div>
              ))}
            </div>
          </div>

          {prop.description && (
            <div className="card" style={{ padding:'1rem' }}>
              <h3 style={{ marginBottom:'.5rem' }}>Descripción</h3>
              <p style={{ color:'#475569', lineHeight:1.7 }}>{prop.description}</p>
            </div>
          )}

          {/* Mapa placeholder (HU-03) */}
          {prop.latitude && prop.longitude && (
            <div className="card" style={{ padding:'1rem', marginTop:'1rem' }}>
              <h3 style={{ marginBottom:'.5rem' }}>Ubicación</h3>
              <div style={{ background:'#e2e8f0', height:200, borderRadius:8,
                            display:'flex', alignItems:'center', justifyContent:'center',
                            color:'#64748b' }}>
                📍 {prop.latitude.toFixed(4)}, {prop.longitude.toFixed(4)}
                <br />(Mapa interactivo – integrar Leaflet/Google Maps)
              </div>
            </div>
          )}
        </div>

        {/* Panel contacto (HU-04) */}
        <div>
          <div className="card" style={{ padding:'1.5rem', position:'sticky', top:80 }}>
            <h3 style={{ marginBottom:'1rem' }}>Contactar al agente</h3>
            {sent ? (
              <div style={{ background:'#dcfce7', color:'#15803d', padding:'1rem',
                            borderRadius:8, textAlign:'center' }}>
                ✅ Mensaje enviado. El agente se contactará pronto.
              </div>
            ) : (
              <>
                <button className="btn btn-primary" style={{ width:'100%', marginBottom:'1rem' }}
                        onClick={() => setShowForm(!showForm)}>
                  💬 {showForm ? 'Cerrar' : 'Enviar mensaje'}
                </button>
                {showForm && (
                  <form onSubmit={handleContact}>
                    <div className="form-group">
                      <label>Tu mensaje</label>
                      <textarea rows={4} value={message} onChange={e=>setMessage(e.target.value)}
                                required style={{ width:'100%', padding:'.5rem', borderRadius:6,
                                                  border:'1.5px solid #d1d5db', fontSize:'.9rem' }}
                                placeholder="Hola, estoy interesado en esta propiedad..."/>
                    </div>
                    <button className="btn btn-success" style={{ width:'100%' }} type="submit">
                      Enviar consulta
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

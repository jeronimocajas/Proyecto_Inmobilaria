import React from 'react';
import { Link } from 'react-router-dom';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function StatusBadge({ status }) {
  const map = { disponible:'badge-green', vendido:'badge-red', alquilado:'badge-yellow' };
  return <span className={`badge ${map[status]||'badge-blue'}`}>{status}</span>;
}

export default function PropertyCard({ prop }) {
  const img = prop.images?.[0];
  const imgSrc = img
    ? (img.startsWith('http') ? img : `${API_URL}${img}`)
    : null;

  return (
    <Link to={`/property/${prop.id}`} style={{ textDecoration:'none', color:'inherit' }}>
      <div className="card" style={{ overflow:'hidden', transition:'transform .2s' }}
           onMouseEnter={e=>e.currentTarget.style.transform='translateY(-3px)'}
           onMouseLeave={e=>e.currentTarget.style.transform='translateY(0)'}>
        <div style={{ height:180, background:'#e2e8f0', overflow:'hidden' }}>
          {imgSrc
            ? <img src={imgSrc} alt={prop.title}
                   style={{ width:'100%', height:'100%', objectFit:'cover' }} />
            : <div style={{ display:'flex', alignItems:'center', justifyContent:'center',
                            height:'100%', fontSize:'3rem', color:'#94a3b8' }}>🏠</div>
          }
        </div>
        <div style={{ padding:'1rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'.4rem' }}>
            <StatusBadge status={prop.status} />
            <span className="badge badge-blue">{prop.transaction}</span>
          </div>
          <h3 style={{ fontSize:'1rem', marginBottom:'.3rem', lineHeight:1.3 }}>{prop.title}</h3>
          <p style={{ color:'#64748b', fontSize:'.85rem', marginBottom:'.5rem' }}>
            📍 {prop.city || prop.location}
          </p>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <strong style={{ fontSize:'1.1rem', color:'#2563eb' }}>
              ${prop.price?.toLocaleString()}
            </strong>
            <span style={{ fontSize:'.8rem', color:'#94a3b8' }}>
              {prop.bedrooms}🛏 {prop.bathrooms}🚿 {prop.area_m2}m²
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

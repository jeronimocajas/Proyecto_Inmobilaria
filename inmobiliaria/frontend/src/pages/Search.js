import React, { useState, useEffect } from 'react';
import { searchProps } from '../services/api';
import PropertyCard from '../components/PropertyCard';

const TYPES = ['','casa','apartamento','local','terreno'];
const TRANS = ['','venta','alquiler'];

export default function Search() {
  const [filters, setFilters] = useState({
    q:'', city:'', property_type:'', transaction:'',
    price_min:'', price_max:'', bedrooms_min:'',
  });
  const [results, setResults]   = useState([]);
  const [total,   setTotal]     = useState(0);
  const [loading, setLoading]   = useState(false);

  const handle = (e) => setFilters({...filters, [e.target.name]: e.target.value});

  const doSearch = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([,v]) => v !== '')
      );
      const { data } = await searchProps(params);
      setResults(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { doSearch(); }, []); // carga inicial

  const inputStyle = { width:'100%', padding:'.5rem', border:'1.5px solid #d1d5db',
                        borderRadius:6, fontSize:'.9rem' };

  return (
    <div className="page container">
      <h2 style={{ marginBottom:'1.5rem' }}>Buscar propiedades</h2>

      {/* Panel de filtros */}
      <div className="card" style={{ padding:'1.5rem', marginBottom:'2rem' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:'1rem' }}>
          <div>
            <label style={{ fontSize:'.85rem', fontWeight:500 }}>Texto libre</label>
            <input name="q" value={filters.q} onChange={handle} placeholder="Buscar..." style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize:'.85rem', fontWeight:500 }}>Ciudad</label>
            <input name="city" value={filters.city} onChange={handle} placeholder="Ciudad" style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize:'.85rem', fontWeight:500 }}>Tipo</label>
            <select name="property_type" value={filters.property_type} onChange={handle} style={inputStyle}>
              {TYPES.map(t => <option key={t} value={t}>{t || 'Todos'}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize:'.85rem', fontWeight:500 }}>Transacción</label>
            <select name="transaction" value={filters.transaction} onChange={handle} style={inputStyle}>
              {TRANS.map(t => <option key={t} value={t}>{t || 'Venta y alquiler'}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize:'.85rem', fontWeight:500 }}>Precio mín.</label>
            <input name="price_min" type="number" value={filters.price_min}
                   onChange={handle} placeholder="$ Mínimo" style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize:'.85rem', fontWeight:500 }}>Precio máx.</label>
            <input name="price_max" type="number" value={filters.price_max}
                   onChange={handle} placeholder="$ Máximo" style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize:'.85rem', fontWeight:500 }}>Habitaciones mín.</label>
            <input name="bedrooms_min" type="number" value={filters.bedrooms_min}
                   onChange={handle} placeholder="Hab. mínimas" style={inputStyle} />
          </div>
        </div>
        <div style={{ marginTop:'1rem', textAlign:'right' }}>
          <button className="btn btn-primary" onClick={doSearch} disabled={loading}>
            {loading ? 'Buscando...' : '🔍 Buscar'}
          </button>
        </div>
      </div>

      {/* Resultados */}
      <p style={{ marginBottom:'1rem', color:'#64748b' }}>{total} resultado(s)</p>
      {results.length === 0 && !loading && (
        <p style={{ color:'#64748b', textAlign:'center', padding:'3rem' }}>
          No se encontraron propiedades con esos filtros.
        </p>
      )}
      <div className="grid-3">
        {results.map(p => <PropertyCard key={p.id} prop={p} />)}
      </div>
    </div>
  );
}

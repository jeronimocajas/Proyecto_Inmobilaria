import React, { useState } from 'react';
import { getSummaryReport } from '../services/api';

export default function Reports() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo,   setDateTo]   = useState('');
  const [report,   setReport]   = useState(null);
  const [loading,  setLoading]  = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo)   params.date_to   = dateTo;
      const { data } = await getSummaryReport(params);
      setReport(data);
    } catch (err) {
      alert('Error al cargar reporte');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, color }) => (
    <div className="card" style={{ padding:'1.5rem', textAlign:'center', borderTop:`4px solid ${color}` }}>
      <div style={{ fontSize:'2rem', fontWeight:700, color }}>{value}</div>
      <div style={{ color:'#64748b', fontSize:'.9rem', marginTop:'.25rem' }}>{label}</div>
    </div>
  );

  return (
    <div className="page container">
      <h2 style={{ marginBottom:'1.5rem' }}>Reportes de negocio</h2>

      {/* Filtro de fechas */}
      <div className="card" style={{ padding:'1.5rem', marginBottom:'2rem',
                                      display:'flex', gap:'1rem', alignItems:'flex-end', flexWrap:'wrap' }}>
        <div className="form-group" style={{ margin:0 }}>
          <label>Desde</label>
          <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} />
        </div>
        <div className="form-group" style={{ margin:0 }}>
          <label>Hasta</label>
          <input type="date" value={dateTo}   onChange={e=>setDateTo(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={load} disabled={loading}>
          {loading ? 'Cargando...' : '📊 Generar reporte'}
        </button>
      </div>

      {report && (
        <>
          {/* KPIs */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',
                        gap:'1rem', marginBottom:'2rem' }}>
            <StatCard label="Total propiedades" value={report.totals.propiedades} color="#2563eb" />
            <StatCard label="Vendidas"           value={report.totals.vendidas}    color="#dc2626" />
            <StatCard label="Alquiladas"         value={report.totals.alquiladas}  color="#d97706" />
            <StatCard label="Disponibles"        value={report.totals.disponibles} color="#16a34a" />
          </div>

          {/* Ingresos */}
          <div className="card" style={{ padding:'1.5rem', marginBottom:'2rem' }}>
            <h3 style={{ marginBottom:'1rem' }}>Ingresos estimados</h3>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem' }}>
              {[
                ['Ventas',    report.revenue.ventas,    '#dc2626'],
                ['Alquileres',report.revenue.alquileres,'#d97706'],
                ['Total',     report.revenue.total,     '#2563eb'],
              ].map(([l,v,c]) => (
                <div key={l} style={{ textAlign:'center', padding:'1rem', background:'#f8fafc', borderRadius:8 }}>
                  <div style={{ fontSize:'1.5rem', fontWeight:700, color:c }}>
                    ${v?.toLocaleString()}
                  </div>
                  <div style={{ color:'#64748b', fontSize:'.85rem' }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Por tipo */}
          {Object.keys(report.by_type).length > 0 && (
            <div className="card" style={{ padding:'1.5rem', marginBottom:'2rem' }}>
              <h3 style={{ marginBottom:'1rem' }}>Por tipo de propiedad</h3>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead style={{ background:'#f1f5f9' }}>
                  <tr>{['Tipo','Total','Vendidas','Alquiladas'].map(h => (
                    <th key={h} style={{ padding:'.6rem 1rem', textAlign:'left',
                                         fontSize:'.85rem', color:'#64748b' }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {Object.entries(report.by_type).map(([tipo, datos]) => (
                    <tr key={tipo} style={{ borderTop:'1px solid #f1f5f9' }}>
                      <td style={{ padding:'.6rem 1rem', textTransform:'capitalize' }}>{tipo}</td>
                      <td style={{ padding:'.6rem 1rem' }}>{datos.total}</td>
                      <td style={{ padding:'.6rem 1rem' }}>{datos.vendido}</td>
                      <td style={{ padding:'.6rem 1rem' }}>{datos.alquilado}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Transacciones cerradas */}
          {report.transactions.length > 0 && (
            <div className="card" style={{ padding:'1.5rem' }}>
              <h3 style={{ marginBottom:'1rem' }}>Transacciones ({report.transactions.length})</h3>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead style={{ background:'#f1f5f9' }}>
                    <tr>{['Propiedad','Tipo','Estado','Precio','Fecha'].map(h => (
                      <th key={h} style={{ padding:'.6rem 1rem', textAlign:'left',
                                           fontSize:'.85rem', color:'#64748b' }}>{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody>
                    {report.transactions.map(t => (
                      <tr key={t.id} style={{ borderTop:'1px solid #f1f5f9' }}>
                        <td style={{ padding:'.6rem 1rem' }}>{t.title}</td>
                        <td style={{ padding:'.6rem 1rem' }}>{t.type}</td>
                        <td style={{ padding:'.6rem 1rem' }}>
                          <span className={`badge ${t.status==='vendido'?'badge-red':'badge-yellow'}`}>{t.status}</span>
                        </td>
                        <td style={{ padding:'.6rem 1rem' }}>${t.price?.toLocaleString()}</td>
                        <td style={{ padding:'.6rem 1rem', fontSize:'.85rem', color:'#64748b' }}>
                          {t.created_at ? new Date(t.created_at).toLocaleDateString('es') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

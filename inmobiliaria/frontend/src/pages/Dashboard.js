import React, { useState, useEffect, useRef } from 'react';
import { getProperties, createProperty, changeStatus, deleteProperty, 
         getAgentInquiries, uploadImages, getMessages, sendMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const INIT = { title:'', description:'', price:'', location:'', city:'',
               property_type:'casa', transaction:'venta',
               area_m2:'', bedrooms:'', bathrooms:'' };

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function Dashboard() {
  const { user } = useAuth();
  const [tab,        setTab]        = useState('props');
  const [props,      setProps]      = useState([]);
  const [inquiries,  setInquiries]  = useState([]);
  const [form,       setForm]       = useState(INIT);
  const [images,     setImages]     = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [msg,        setMsg]        = useState('');
  const [activeChat, setActiveChat] = useState(null);
  const [messages,   setMessages]   = useState([]);
  const [newMsg,     setNewMsg]     = useState('');
  const [sending,    setSending]    = useState(false);
  const chatEndRef = useRef(null);

  const loadProps = () => getProperties({ limit:50 }).then(r => setProps(r.data.items || []));
  const loadInq   = () => getAgentInquiries().then(r => setInquiries(r.data || []));

  useEffect(() => { loadProps(); loadInq(); }, []);

  // Scroll al fondo del chat
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const openChat = async (inq) => {
    setActiveChat(inq);
    const r = await getMessages(inq.id);
    setMessages(r.data || []);
  };

  const closeChat = () => { setActiveChat(null); setMessages([]); setNewMsg(''); };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    setSending(true);
    try {
      await sendMessage(activeChat.id, { content: newMsg });
      setNewMsg('');
      const r = await getMessages(activeChat.id);
      setMessages(r.data || []);
    } finally { setSending(false); }
  };

  const getPropName = (propId) => {
    const p = props.find(p => p.id === propId);
    return p ? p.title : `ID: ${propId?.slice(0,8)}...`;
  };

  const handle = (e) => setForm({...form, [e.target.name]: e.target.value});

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setMsg('');
    try {
      const res = await createProperty({
        ...form,
        price:     parseFloat(form.price),
        area_m2:   form.area_m2   ? parseFloat(form.area_m2)   : null,
        bedrooms:  form.bedrooms  ? parseInt(form.bedrooms)     : 0,
        bathrooms: form.bathrooms ? parseInt(form.bathrooms)    : 0,
      });
      if (images.length > 0) {
        const fd = new FormData();
        images.forEach(f => fd.append('files', f));
        await uploadImages(res.data.id, fd);
      }
      setMsg('success'); setForm(INIT); setImages([]); setShowCreate(false);
      loadProps();
    } catch (err) {
      setMsg('error:' + (err.response?.data?.detail || 'Error al publicar'));
    } finally { setSaving(false); }
  };

  const handleStatus = async (id, status) => { await changeStatus(id, status); loadProps(); };
  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta propiedad?')) return;
    await deleteProperty(id); loadProps();
  };

  const statusColor = (s) => s==='disponible'?'#10b981':s==='vendido'?'#ef4444':'#f59e0b';
  const statusBg    = (s) => s==='disponible'?'rgba(16,185,129,.12)':s==='vendido'?'rgba(239,68,68,.12)':'rgba(245,158,11,.12)';

  return (
    <div style={{ background:'#f8fafc', minHeight:'100vh', fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;700&family=Playfair+Display:wght@700&display=swap');
        .dash-header{background:linear-gradient(135deg,#1e3a5f 0%,#2563eb 100%);padding:2rem;color:#fff}
        .dash-kpi-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:1rem;max-width:1200px;margin:1.5rem auto 0}
        .kpi{background:rgba(255,255,255,.12);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:1.1rem 1.25rem;display:flex;align-items:center;gap:.9rem}
        .kpi-icon{width:42px;height:42px;border-radius:10px;background:rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0}
        .kpi-val{font-size:1.5rem;font-weight:700;color:#fff;line-height:1}
        .kpi-lbl{font-size:.75rem;color:rgba(255,255,255,.6);margin-top:.2rem}
        .dash-body{max-width:1200px;margin:0 auto;padding:2rem}
        .dash-tabs{display:flex;gap:.5rem;margin-bottom:1.75rem;border-bottom:2px solid #e2e8f0;padding-bottom:0}
        .dash-tab{background:none;border:none;padding:.6rem 1.25rem;font-size:.9rem;font-weight:500;cursor:pointer;color:#94a3b8;border-bottom:2px solid transparent;margin-bottom:-2px;transition:all .2s;font-family:'DM Sans',sans-serif}
        .dash-tab.active{color:#2563eb;border-bottom-color:#2563eb}
        .pub-btn{background:linear-gradient(135deg,#f97316,#ec4899);color:#fff;border:none;padding:.7rem 1.5rem;border-radius:10px;font-size:.9rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:.5rem;margin-bottom:1.5rem;box-shadow:0 4px 14px rgba(249,115,22,.35);transition:transform .2s,box-shadow .2s;font-family:'DM Sans',sans-serif}
        .pub-btn:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(249,115,22,.45)}
        .form-card{background:#fff;border-radius:16px;padding:2rem;margin-bottom:2rem;border:1px solid #e2e8f0;box-shadow:0 4px 20px rgba(0,0,0,.05);animation:slideDown .3s ease}
        @keyframes slideDown{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:translateY(0)}}
        .form-title{font-family:'Playfair Display',serif;font-size:1.4rem;color:#0f172a;margin-bottom:1.5rem;padding-bottom:1rem;border-bottom:1px solid #f1f5f9}
        .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        .f-group label{display:block;font-size:.8rem;font-weight:600;color:#475569;margin-bottom:.4rem;text-transform:uppercase;letter-spacing:.04em}
        .f-group input,.f-group select,.f-group textarea{width:100%;padding:.65rem .9rem;border:1.5px solid #e2e8f0;border-radius:8px;font-size:.9rem;font-family:'DM Sans',sans-serif;color:#0f172a;transition:border-color .2s,box-shadow .2s;background:#fafafa}
        .f-group input:focus,.f-group select:focus,.f-group textarea:focus{outline:none;border-color:#f97316;box-shadow:0 0 0 3px rgba(249,115,22,.1);background:#fff}
        .upload-zone{border:2px dashed #e2e8f0;border-radius:10px;padding:1.5rem;text-align:center;cursor:pointer;transition:border-color .2s,background .2s;margin-top:1rem}
        .upload-zone:hover{border-color:#f97316;background:#fff8f5}
        .submit-btn{margin-top:1.25rem;background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border:none;padding:.75rem 2rem;border-radius:10px;font-size:.95rem;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;box-shadow:0 4px 14px rgba(37,99,235,.35);transition:transform .2s,opacity .2s}
        .submit-btn:hover:not(:disabled){transform:translateY(-1px)}
        .submit-btn:disabled{opacity:.7;cursor:not-allowed}
        .props-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.25rem}
        .prop-card{background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 2px 10px rgba(0,0,0,.04);transition:transform .2s,box-shadow .2s}
        .prop-card:hover{transform:translateY(-3px);box-shadow:0 8px 24px rgba(0,0,0,.09)}
        .prop-img{height:160px;background:linear-gradient(135deg,#dbeafe,#e0e7ff);overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center;font-size:3rem}
        .prop-body{padding:1.1rem}
        .prop-title{font-weight:600;color:#0f172a;font-size:.95rem;margin-bottom:.3rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .prop-price{font-family:'Playfair Display',serif;font-size:1.25rem;color:#2563eb;font-weight:700}
        .prop-meta{display:flex;gap:.5rem;margin:.6rem 0;flex-wrap:wrap}
        .prop-tag{background:#f1f5f9;color:#475569;padding:.2rem .6rem;border-radius:6px;font-size:.75rem}
        .prop-actions{display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.75rem;padding-top:.75rem;border-top:1px solid #f1f5f9}
        .act-btn{flex:1;min-width:70px;padding:.35rem .5rem;border-radius:7px;border:1px solid transparent;font-size:.75rem;font-weight:600;cursor:pointer;transition:all .15s;font-family:'DM Sans',sans-serif;text-align:center}
        .act-sell{background:#fef2f2;color:#dc2626;border-color:#fecaca}
        .act-sell:hover{background:#dc2626;color:#fff}
        .act-rent{background:#f0fdf4;color:#16a34a;border-color:#bbf7d0}
        .act-rent:hover{background:#16a34a;color:#fff}
        .act-avail{background:#eff6ff;color:#2563eb;border-color:#bfdbfe}
        .act-avail:hover{background:#2563eb;color:#fff}
        .act-del{background:#fef2f2;color:#dc2626;border-color:#fecaca;min-width:auto;flex:none}
        .act-del:hover{background:#dc2626;color:#fff}

        /* Consultas */
        .inq-card{background:#fff;border-radius:12px;padding:1.25rem;border:1px solid #e2e8f0;margin-bottom:1rem;border-left:4px solid #2563eb;box-shadow:0 2px 8px rgba(0,0,0,.04);cursor:pointer;transition:box-shadow .2s,transform .2s}
        .inq-card:hover{box-shadow:0 6px 20px rgba(0,0,0,.08);transform:translateY(-1px)}
        .inq-card.unread{border-left-color:#f97316}

        /* Modal chat */
        .chat-overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1rem;backdrop-filter:blur(4px)}
        .chat-modal{background:#fff;border-radius:20px;width:100%;max-width:560px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.2);overflow:hidden}
        .chat-header{background:linear-gradient(135deg,#1e3a5f,#2563eb);padding:1.25rem 1.5rem;color:#fff;display:flex;justify-content:space-between;align-items:center}
        .chat-messages{flex:1;overflow-y:auto;padding:1.25rem;display:flex;flex-direction:column;gap:.75rem;background:#f8fafc;min-height:300px}
        .bubble{max-width:75%;padding:.7rem 1rem;border-radius:14px;font-size:.875rem;line-height:1.5;position:relative}
        .bubble-agent{background:#2563eb;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
        .bubble-client{background:#fff;color:#0f172a;align-self:flex-start;border-bottom-left-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,.08);border:1px solid #e2e8f0}
        .bubble-time{font-size:.68rem;opacity:.6;margin-top:.3rem;text-align:right}
        .chat-input{padding:1rem 1.25rem;border-top:1px solid #e2e8f0;display:flex;gap:.75rem;background:#fff}
        .chat-input input{flex:1;padding:.65rem 1rem;border:1.5px solid #e2e8f0;border-radius:10px;font-size:.9rem;font-family:'DM Sans',sans-serif;outline:none;transition:border-color .2s}
        .chat-input input:focus{border-color:#2563eb}
        .send-btn{background:#2563eb;color:#fff;border:none;padding:.65rem 1.25rem;border-radius:10px;cursor:pointer;font-weight:600;font-size:.875rem;transition:background .2s;font-family:'DM Sans',sans-serif}
        .send-btn:hover{background:#1d4ed8}
        .send-btn:disabled{opacity:.6;cursor:not-allowed}

        .success-toast{background:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;padding:.75rem 1rem;border-radius:10px;margin-bottom:1.25rem;display:flex;align-items:center;gap:.5rem;font-weight:500}
        .error-toast{background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:.75rem 1rem;border-radius:10px;margin-bottom:1.25rem;display:flex;align-items:center;gap:.5rem}
      `}</style>

      {/* Header */}
      <div className="dash-header">
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.75rem', color:'#fff', marginBottom:'.2rem' }}>
                Panel del agente
              </h2>
              <p style={{ color:'rgba(255,255,255,.6)', fontSize:'.875rem' }}>
                Bienvenido, <strong style={{ color:'#fff' }}>{user?.full_name}</strong>
              </p>
            </div>
            <div style={{ background:'rgba(255,255,255,.15)', padding:'.4rem 1rem', borderRadius:99, fontSize:'.8rem', color:'#fff', fontWeight:500 }}>
              🏢 Agente inmobiliario
            </div>
          </div>
          <div className="dash-kpi-row">
            {[['🏠',props.length,'Total'],['✅',props.filter(p=>p.status==='disponible').length,'Disponibles'],
              ['🔴',props.filter(p=>p.status==='vendido').length,'Vendidas'],
              ['🟡',props.filter(p=>p.status==='alquilado').length,'Alquiladas'],
              ['💬',inquiries.length,'Consultas']].map(([icon,val,lbl])=>(
              <div className="kpi" key={lbl}>
                <div className="kpi-icon">{icon}</div>
                <div><div className="kpi-val">{val}</div><div className="kpi-lbl">{lbl}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cuerpo */}
      <div className="dash-body">
        <div className="dash-tabs">
          <button className={`dash-tab${tab==='props'?' active':''}`} onClick={()=>setTab('props')}>
            🏠 Mis propiedades ({props.length})
          </button>
          <button className={`dash-tab${tab==='inq'?' active':''}`} onClick={()=>setTab('inq')}>
            💬 Consultas ({inquiries.filter(i=>!i.is_read).length} nuevas)
          </button>
        </div>

        {/* Tab propiedades */}
        {tab==='props' && (
          <>
            <button className="pub-btn" onClick={()=>setShowCreate(!showCreate)}>
              {showCreate ? '✕ Cancelar' : '+ Publicar propiedad'}
            </button>
            {msg==='success' && <div className="success-toast">✅ Propiedad publicada exitosamente</div>}
            {msg.startsWith('error:') && <div className="error-toast">⚠️ {msg.replace('error:','')}</div>}

            {showCreate && (
              <div className="form-card">
                <div className="form-title">📋 Nueva propiedad</div>
                <form onSubmit={submit}>
                  <div className="form-grid">
                    {[['title','Título','text',true],['location','Ubicación','text',true],
                      ['city','Ciudad','text',false],['price','Precio ($)','number',true],
                      ['area_m2','Área (m²)','number',false],['bedrooms','Habitaciones','number',false],
                      ['bathrooms','Baños','number',false]].map(([name,label,type,req])=>(
                      <div className="f-group" key={name}>
                        <label>{label}</label>
                        <input name={name} type={type} value={form[name]} onChange={handle} required={req} placeholder={type==='number'?'0':label}/>
                      </div>
                    ))}
                    <div className="f-group">
                      <label>Tipo de inmueble</label>
                      <select name="property_type" value={form.property_type} onChange={handle}>
                        {['casa','apartamento','local','terreno'].map(t=><option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="f-group">
                      <label>Transacción</label>
                      <select name="transaction" value={form.transaction} onChange={handle}>
                        <option>venta</option><option>alquiler</option>
                      </select>
                    </div>
                  </div>
                  <div className="f-group" style={{ marginTop:'1rem' }}>
                    <label>Descripción</label>
                    <textarea name="description" rows={3} value={form.description} onChange={handle} placeholder="Describe la propiedad..." style={{ resize:'vertical' }}/>
                  </div>
                  <div className="upload-zone" onClick={()=>document.getElementById('img-input').click()}>
                    <input id="img-input" type="file" multiple accept="image/*" style={{ display:'none' }} onChange={e=>setImages(Array.from(e.target.files))}/>
                    {images.length > 0 ? (
                      <div>
                        <p style={{ color:'#16a34a', fontWeight:600, marginBottom:'.75rem' }}>✅ {images.length} foto(s)</p>
                        <div style={{ display:'flex', gap:'.5rem', justifyContent:'center', flexWrap:'wrap' }}>
                          {images.map((f,i)=><img key={i} src={URL.createObjectURL(f)} alt={i} style={{ width:72, height:56, objectFit:'cover', borderRadius:8, border:'2px solid #e2e8f0' }}/>)}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize:'2rem', marginBottom:'.5rem' }}>📷</div>
                        <p style={{ color:'#64748b', fontSize:'.875rem', fontWeight:500 }}>Haz clic para agregar fotos</p>
                        <p style={{ color:'#94a3b8', fontSize:'.78rem' }}>JPG, PNG, WEBP</p>
                      </div>
                    )}
                  </div>
                  <button className="submit-btn" disabled={saving}>{saving?'⏳ Publicando...':'🚀 Publicar propiedad'}</button>
                </form>
              </div>
            )}

            {props.length===0 ? (
              <div style={{ textAlign:'center', padding:'4rem', color:'#94a3b8' }}>
                <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>🏠</div>
                <p style={{ fontWeight:500 }}>No tienes propiedades publicadas</p>
              </div>
            ) : (
              <div className="props-grid">
                {props.map(p=>{
                  const img = p.images?.[0];
                  const imgSrc = img?(img.startsWith('http')?img:`${API_URL}${img}`):null;
                  return (
                    <div key={p.id} className="prop-card">
                      <div className="prop-img">
                        {imgSrc?<img src={imgSrc} alt={p.title} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>:<span>🏡</span>}
                        <div style={{ position:'absolute', top:10, right:10, background:statusBg(p.status), color:statusColor(p.status), padding:'.2rem .7rem', borderRadius:99, fontSize:'.75rem', fontWeight:600 }}>{p.status}</div>
                      </div>
                      <div className="prop-body">
                        <div className="prop-title">{p.title}</div>
                        <div className="prop-price">${p.price?.toLocaleString()}</div>
                        <div className="prop-meta">
                          <span className="prop-tag">📍 {p.city||p.location}</span>
                          <span className="prop-tag">{p.property_type}</span>
                          <span className="prop-tag">{p.transaction}</span>
                          {p.bedrooms>0&&<span className="prop-tag">{p.bedrooms} 🛏</span>}
                          {p.bathrooms>0&&<span className="prop-tag">{p.bathrooms} 🚿</span>}
                          {p.area_m2&&<span className="prop-tag">{p.area_m2}m²</span>}
                        </div>
                        <div className="prop-actions">
                          {p.status!=='vendido'&&<button className="act-btn act-sell" onClick={()=>handleStatus(p.id,'vendido')}>Vendida</button>}
                          {p.status!=='alquilado'&&<button className="act-btn act-rent" onClick={()=>handleStatus(p.id,'alquilado')}>Alquilada</button>}
                          {p.status!=='disponible'&&<button className="act-btn act-avail" onClick={()=>handleStatus(p.id,'disponible')}>Disponible</button>}
                          <button className="act-btn act-del" onClick={()=>handleDelete(p.id)}>🗑</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Tab consultas */}
        {tab==='inq' && (
          <div>
            {inquiries.length===0 ? (
              <div style={{ textAlign:'center', padding:'4rem', color:'#94a3b8' }}>
                <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>💬</div>
                <p style={{ fontWeight:500 }}>No tienes consultas aún</p>
              </div>
            ) : inquiries.map(inq=>(
              <div key={inq.id} className={`inq-card${!inq.is_read?' unread':''}`} onClick={()=>openChat(inq)}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'.6rem' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'.5rem' }}>
                    <div style={{ width:38, height:38, borderRadius:50, background:'linear-gradient(135deg,#2563eb,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:'.9rem', flexShrink:0 }}>
                      {(inq.client_name||'?')[0].toUpperCase()}
                    </div>
                    <div>
                      <strong style={{ color:'#0f172a', fontSize:'.95rem' }}>{inq.client_name||inq.client_email}</strong>
                      {!inq.is_read&&<span style={{ background:'#fff7ed', color:'#ea580c', padding:'.15rem .55rem', borderRadius:99, fontSize:'.72rem', fontWeight:600, marginLeft:'.5rem' }}>Nueva</span>}
                      <div style={{ fontSize:'.78rem', color:'#64748b', marginTop:'.1rem' }}>
                        🏠 <strong>{getPropName(inq.property_id)}</strong>
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ fontSize:'.78rem', color:'#94a3b8' }}>
                      {new Date(inq.created_at).toLocaleDateString('es-CO',{day:'numeric',month:'short'})}
                    </div>
                    <div style={{ fontSize:'.75rem', color:'#2563eb', marginTop:'.2rem', fontWeight:500 }}>
                      💬 Ver chat →
                    </div>
                  </div>
                </div>
                <p style={{ color:'#475569', fontSize:'.875rem', lineHeight:1.5, margin:0, paddingLeft:'3rem' }}>
                  {inq.message.length > 100 ? inq.message.slice(0,100)+'...' : inq.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Chat */}
      {activeChat && (
        <div className="chat-overlay" onClick={(e)=>e.target===e.currentTarget&&closeChat()}>
          <div className="chat-modal">
            {/* Header chat */}
            <div className="chat-header">
              <div style={{ display:'flex', alignItems:'center', gap:.75+'rem' }}>
                <div style={{ width:40, height:40, borderRadius:50, background:'rgba(255,255,255,.2)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:'1rem' }}>
                  {(activeChat.client_name||'?')[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight:600, fontSize:'1rem' }}>{activeChat.client_name||activeChat.client_email}</div>
                  <div style={{ fontSize:'.78rem', opacity:.7 }}>🏠 {getPropName(activeChat.property_id)}</div>
                </div>
              </div>
              <button onClick={closeChat} style={{ background:'rgba(255,255,255,.15)', border:'none', color:'#fff', width:32, height:32, borderRadius:50, cursor:'pointer', fontSize:'1.1rem', display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
            </div>

            {/* Mensaje inicial */}
            <div className="chat-messages">
              <div style={{ textAlign:'center', margin:'.5rem 0' }}>
                <span style={{ background:'#e2e8f0', color:'#64748b', padding:'.25rem .75rem', borderRadius:99, fontSize:'.75rem' }}>
                  Consulta inicial
                </span>
              </div>
              <div className="bubble bubble-client">
                {activeChat.message}
                <div className="bubble-time">
                  {new Date(activeChat.created_at).toLocaleDateString('es-CO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
                </div>
              </div>

              {messages.length > 0 && (
                <>
                  <div style={{ textAlign:'center', margin:'.5rem 0' }}>
                    <span style={{ background:'#e2e8f0', color:'#64748b', padding:'.25rem .75rem', borderRadius:99, fontSize:'.75rem' }}>Conversación</span>
                  </div>
                  {messages.map(m=>(
                    <div key={m.id} className={`bubble ${m.sender_id===user?.id||m.sender_role==='agente'?'bubble-agent':'bubble-client'}`}>
                      {m.content}
                      <div className="bubble-time">
                        {new Date(m.created_at).toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'})}
                      </div>
                    </div>
                  ))}
                </>
              )}
              <div ref={chatEndRef}/>
            </div>

            {/* Input */}
            <form className="chat-input" onSubmit={handleSend}>
              <input value={newMsg} onChange={e=>setNewMsg(e.target.value)}
                     placeholder="Escribe tu respuesta..." disabled={sending}/>
              <button className="send-btn" type="submit" disabled={sending||!newMsg.trim()}>
                {sending?'..':'Enviar'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

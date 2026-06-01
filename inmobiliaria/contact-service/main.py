from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import create_engine, Column, String, DateTime, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from pydantic import BaseModel
from jose import JWTError, jwt
from datetime import datetime
from typing import Optional
import uuid, os

DATABASE_URL = os.getenv("DATABASE_URL")
SECRET_KEY   = os.getenv("SECRET_KEY", "secret")
ALGORITHM    = "HS256"

engine       = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base         = declarative_base()
bearer       = HTTPBearer(auto_error=False)

app = FastAPI(title="Contact Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

# ── Modelos ORM ───────────────────────────────────────────────
class Inquiry(Base):
    __tablename__ = "inquiries"
    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id = Column(String, nullable=False)
    client_id   = Column(String, nullable=False)
    client_name = Column(String)
    client_email= Column(String)
    agent_id    = Column(String, nullable=False)
    message     = Column(Text, nullable=False)
    is_read     = Column(Boolean, default=False)
    created_at  = Column(DateTime, default=datetime.utcnow)

class Message(Base):
    __tablename__ = "messages"
    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    inquiry_id = Column(String, nullable=False)
    sender_id  = Column(String, nullable=False)
    sender_role= Column(String)
    content    = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# ── Schemas ───────────────────────────────────────────────────
class InquiryCreate(BaseModel):
    property_id:  str
    agent_id:     str
    message:      str
    client_name:  Optional[str] = ""
    client_email: Optional[str] = ""

class MessageCreate(BaseModel):
    content: str

# ── Helpers ───────────────────────────────────────────────────
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_user(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    if not creds:
        raise HTTPException(401, "Token requerido")
    try:
        return jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(401, "Token inválido")

def inq_dict(i: Inquiry):
    return {"id": str(i.id), "property_id": i.property_id,
            "client_id": i.client_id, "client_name": i.client_name,
            "client_email": i.client_email, "agent_id": i.agent_id,
            "message": i.message, "is_read": i.is_read,
            "created_at": i.created_at.isoformat()}

def msg_dict(m: Message):
    return {"id": str(m.id), "inquiry_id": m.inquiry_id,
            "sender_id": m.sender_id, "sender_role": m.sender_role,
            "content": m.content,
            "created_at": m.created_at.isoformat()}

# ── Endpoints ─────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "service": "contact"}

# Crear consulta (HU-04: botón Contactar)
@app.post("/inquiries", status_code=201)
def create_inquiry(body: InquiryCreate, db: Session = Depends(get_db),
                   user = Depends(get_user)):
    inq = Inquiry(
        property_id  = body.property_id,
        agent_id     = body.agent_id,
        client_id    = user["sub"],
        client_name  = body.client_name or user.get("email", ""),
        client_email = body.client_email,
        message      = body.message,
    )
    db.add(inq); db.commit(); db.refresh(inq)
    # En producción: enviar notificación email/push al agente aquí
    return inq_dict(inq)

# Listar consultas del agente
@app.get("/inquiries/agent")
def agent_inquiries(db: Session = Depends(get_db), user = Depends(get_user)):
    if user.get("role") not in ("agente", "admin"):
        raise HTTPException(403, "Solo agentes")
    items = db.query(Inquiry).filter(Inquiry.agent_id == user["sub"])\
               .order_by(Inquiry.created_at.desc()).all()
    return [inq_dict(i) for i in items]

# Historial de consultas del cliente (HU-04: historial)
@app.get("/inquiries/client")
def client_inquiries(db: Session = Depends(get_db), user = Depends(get_user)):
    items = db.query(Inquiry).filter(Inquiry.client_id == user["sub"])\
               .order_by(Inquiry.created_at.desc()).all()
    return [inq_dict(i) for i in items]

# Mensajes de una consulta
@app.get("/inquiries/{inq_id}/messages")
def get_messages(inq_id: str, db: Session = Depends(get_db),
                 user = Depends(get_user)):
    msgs = db.query(Message).filter(Message.inquiry_id == inq_id)\
              .order_by(Message.created_at).all()
    return [msg_dict(m) for m in msgs]

# Enviar mensaje en una consulta
@app.post("/inquiries/{inq_id}/messages", status_code=201)
def send_message(inq_id: str, body: MessageCreate,
                 db: Session = Depends(get_db), user = Depends(get_user)):
    inq = db.query(Inquiry).filter(Inquiry.id == inq_id).first()
    if not inq:
        raise HTTPException(404, "Consulta no encontrada")
    msg = Message(inquiry_id=inq_id, sender_id=user["sub"],
                  sender_role=user.get("role"), content=body.content)
    db.add(msg); db.commit(); db.refresh(msg)
    return msg_dict(msg)

# Marcar consulta como leída
@app.patch("/inquiries/{inq_id}/read")
def mark_read(inq_id: str, db: Session = Depends(get_db),
              user = Depends(get_user)):
    inq = db.query(Inquiry).filter(Inquiry.id == inq_id).first()
    if not inq:
        raise HTTPException(404, "Consulta no encontrada")
    inq.is_read = True
    db.commit()
    return {"id": inq_id, "is_read": True}

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from sqlalchemy import create_engine, Column, String, Float, Integer, Boolean, DateTime, Enum, Text
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from pydantic import BaseModel
from jose import JWTError, jwt
from datetime import datetime
from typing import Optional, List
import uuid, os, shutil, pathlib

DATABASE_URL = os.getenv("DATABASE_URL")
SECRET_KEY   = os.getenv("SECRET_KEY", "secret")
ALGORITHM    = "HS256"
UPLOAD_DIR   = pathlib.Path("/app/uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

engine       = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base         = declarative_base()
bearer       = HTTPBearer(auto_error=False)

app = FastAPI(title="Properties Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])
app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")

# ── Modelo ORM ────────────────────────────────────────────────
class Property(Base):
    __tablename__ = "properties"
    id           = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title        = Column(String(200), nullable=False)
    description  = Column(Text)
    price        = Column(Float, nullable=False)
    location     = Column(String(300), nullable=False)
    city         = Column(String(100))
    property_type= Column(Enum("casa","apartamento","local","terreno",
                               name="prop_type"), nullable=False)
    transaction  = Column(Enum("venta","alquiler", name="trans_type"), nullable=False)
    status       = Column(Enum("disponible","vendido","alquilado",
                               name="prop_status"), default="disponible")
    area_m2      = Column(Float)
    bedrooms     = Column(Integer, default=0)
    bathrooms    = Column(Integer, default=0)
    images       = Column(Text, default="")   # CSV de paths
    agent_id     = Column(String)
    latitude     = Column(Float)
    longitude    = Column(Float)
    created_at   = Column(DateTime, default=datetime.utcnow)
    updated_at   = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# ── Schemas ───────────────────────────────────────────────────
class PropertyCreate(BaseModel):
    title:         str
    description:   Optional[str] = ""
    price:         float
    location:      str
    city:          Optional[str] = ""
    property_type: str
    transaction:   str
    area_m2:       Optional[float] = None
    bedrooms:      Optional[int]   = 0
    bathrooms:     Optional[int]   = 0
    latitude:      Optional[float] = None
    longitude:     Optional[float] = None

class PropertyUpdate(BaseModel):
    title:         Optional[str]   = None
    description:   Optional[str]   = None
    price:         Optional[float] = None
    location:      Optional[str]   = None
    city:          Optional[str]   = None
    status:        Optional[str]   = None
    area_m2:       Optional[float] = None
    bedrooms:      Optional[int]   = None
    bathrooms:     Optional[int]   = None

# ── Helpers ───────────────────────────────────────────────────
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_agent(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    if not creds:
        raise HTTPException(401, "Token requerido")
    try:
        payload = jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("role") not in ("agente", "admin"):
            raise HTTPException(403, "Solo agentes pueden gestionar propiedades")
        return payload
    except JWTError:
        raise HTTPException(401, "Token inválido")

def prop_to_dict(p: Property):
    images = p.images.split(",") if p.images else []
    return {
        "id": str(p.id), "title": p.title, "description": p.description,
        "price": p.price, "location": p.location, "city": p.city,
        "property_type": p.property_type, "transaction": p.transaction,
        "status": p.status, "area_m2": p.area_m2,
        "bedrooms": p.bedrooms, "bathrooms": p.bathrooms,
        "images": [img for img in images if img],
        "agent_id": p.agent_id, "latitude": p.latitude,
        "longitude": p.longitude,
        "created_at": p.created_at.isoformat() if p.created_at else None,
    }

# ── Endpoints ─────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "service": "properties"}

@app.get("/properties")
def list_properties(
    skip: int = 0, limit: int = 20,
    db: Session = Depends(get_db)
):
    props = db.query(Property).offset(skip).limit(limit).all()
    return {"total": db.query(Property).count(),
            "items": [prop_to_dict(p) for p in props]}

@app.get("/properties/{prop_id}")
def get_property(prop_id: str, db: Session = Depends(get_db)):
    p = db.query(Property).filter(Property.id == prop_id).first()
    if not p:
        raise HTTPException(404, "Propiedad no encontrada")
    return prop_to_dict(p)

@app.post("/properties", status_code=201)
def create_property(body: PropertyCreate, db: Session = Depends(get_db),
                    agent = Depends(get_agent)):
    p = Property(**body.model_dump(), agent_id=agent["sub"])
    db.add(p); db.commit(); db.refresh(p)
    return prop_to_dict(p)

@app.put("/properties/{prop_id}")
def update_property(prop_id: str, body: PropertyUpdate,
                    db: Session = Depends(get_db), agent = Depends(get_agent)):
    p = db.query(Property).filter(Property.id == prop_id).first()
    if not p:
        raise HTTPException(404, "Propiedad no encontrada")
    if p.agent_id != agent["sub"] and agent["role"] != "admin":
        raise HTTPException(403, "No autorizado")
    for field, val in body.model_dump(exclude_none=True).items():
        setattr(p, field, val)
    db.commit(); db.refresh(p)
    return prop_to_dict(p)

@app.delete("/properties/{prop_id}", status_code=204)
def delete_property(prop_id: str, db: Session = Depends(get_db),
                    agent = Depends(get_agent)):
    p = db.query(Property).filter(Property.id == prop_id).first()
    if not p:
        raise HTTPException(404, "Propiedad no encontrada")
    if p.agent_id != agent["sub"] and agent["role"] != "admin":
        raise HTTPException(403, "No autorizado")
    db.delete(p); db.commit()

@app.post("/properties/{prop_id}/images")
async def upload_images(prop_id: str,
                        files: List[UploadFile] = File(...),
                        db: Session = Depends(get_db),
                        agent = Depends(get_agent)):
    p = db.query(Property).filter(Property.id == prop_id).first()
    if not p:
        raise HTTPException(404, "Propiedad no encontrada")
    saved = []
    for f in files:
        ext  = pathlib.Path(f.filename).suffix
        name = f"{uuid.uuid4()}{ext}"
        dest = UPLOAD_DIR / name
        with open(dest, "wb") as out:
            shutil.copyfileobj(f.file, out)
        saved.append(f"/uploads/{name}")
    existing = p.images.split(",") if p.images else []
    existing = [i for i in existing if i]
    p.images = ",".join(existing + saved)
    db.commit(); db.refresh(p)
    return {"images": saved}

@app.patch("/properties/{prop_id}/status")
def change_status(prop_id: str, status: str,
                  db: Session = Depends(get_db), agent = Depends(get_agent)):
    allowed = {"disponible", "vendido", "alquilado"}
    if status not in allowed:
        raise HTTPException(400, f"Estado debe ser: {allowed}")
    p = db.query(Property).filter(Property.id == prop_id).first()
    if not p:
        raise HTTPException(404, "Propiedad no encontrada")
    p.status = status
    db.commit()
    return {"id": prop_id, "status": status}

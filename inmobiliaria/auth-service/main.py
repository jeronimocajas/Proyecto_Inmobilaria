from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import create_engine, Column, String, Boolean, DateTime, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
import uuid, os

DATABASE_URL = os.getenv("DATABASE_URL")
SECRET_KEY   = os.getenv("SECRET_KEY", "secret")
ALGORITHM    = os.getenv("ALGORITHM", "HS256")

engine       = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base         = declarative_base()
pwd_ctx      = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer       = HTTPBearer()

app = FastAPI(title="Auth Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

# ── Modelo ORM ────────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"
    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email      = Column(String, unique=True, index=True, nullable=False)
    full_name  = Column(String, nullable=False)
    hashed_pw  = Column(String, nullable=False)
    role       = Column(Enum("cliente", "agente", "admin", name="user_role"),
                        default="cliente")
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# ── Schemas ───────────────────────────────────────────────────
class RegisterIn(BaseModel):
    email:     str
    full_name: str
    password:  str
    role:      str = "cliente"

class LoginIn(BaseModel):
    email:    str
    password: str

class TokenOut(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    role:         str
    user_id:      str

# ── Helpers ───────────────────────────────────────────────────
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_token(data: dict, expires_delta: timedelta = timedelta(hours=24)):
    payload = data.copy()
    payload["exp"] = datetime.utcnow() + expires_delta
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=401, detail="Token inválido")

# ── Endpoints ─────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "service": "auth"}

@app.post("/register", status_code=201)
def register(body: RegisterIn, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(400, "Email ya registrado")
    user = User(
        email     = body.email,
        full_name = body.full_name,
        hashed_pw = pwd_ctx.hash(body.password),
        role      = body.role,
    )
    db.add(user); db.commit(); db.refresh(user)
    return {"id": str(user.id), "email": user.email, "role": user.role}

@app.post("/login", response_model=TokenOut)
def login(body: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email).first()
    if not user or not pwd_ctx.verify(body.password, user.hashed_pw):
        raise HTTPException(401, "Credenciales incorrectas")
    token = create_token({"sub": str(user.id), "role": user.role,
                          "email": user.email})
    return TokenOut(access_token=token, role=user.role,
                    user_id=str(user.id))

@app.post("/verify")
def verify_token(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    payload = decode_token(creds.credentials)
    return {"user_id": payload["sub"], "role": payload["role"],
            "email": payload["email"]}

@app.get("/users/me")
def me(creds: HTTPAuthorizationCredentials = Depends(bearer),
       db: Session = Depends(get_db)):
    payload = decode_token(creds.credentials)
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(404, "Usuario no encontrado")
    return {"id": str(user.id), "email": user.email,
            "full_name": user.full_name, "role": user.role}

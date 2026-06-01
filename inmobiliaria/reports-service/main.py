from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from datetime import datetime, date
from typing import Optional
import httpx, os

SECRET_KEY      = os.getenv("SECRET_KEY", "secret")
ALGORITHM       = "HS256"
PROPERTIES_URL  = os.getenv("PROPERTIES_SERVICE_URL", "http://properties-service:8002")
bearer          = HTTPBearer(auto_error=False)

app = FastAPI(title="Reports Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

def get_admin(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    if not creds:
        raise HTTPException(401, "Token requerido")
    try:
        payload = jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("role") not in ("agente", "admin"):
            raise HTTPException(403, "Solo agentes o administradores")
        return payload
    except JWTError:
        raise HTTPException(401, "Token inválido")

@app.get("/health")
def health():
    return {"status": "ok", "service": "reports"}

@app.get("/reports/summary")
async def summary_report(
    date_from: Optional[date] = Query(None, description="Fecha inicio YYYY-MM-DD"),
    date_to:   Optional[date] = Query(None, description="Fecha fin   YYYY-MM-DD"),
    user = Depends(get_admin)
):
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(f"{PROPERTIES_URL}/properties", params={"limit": 1000})
        resp.raise_for_status()
        all_props = resp.json().get("items", [])

    # Filtrar por rango de fechas si se provee
    if date_from or date_to:
        def in_range(p):
            raw = p.get("created_at") or ""
            try:
                d = datetime.fromisoformat(raw).date()
            except Exception:
                return True
            if date_from and d < date_from:
                return False
            if date_to   and d > date_to:
                return False
            return True
        all_props = [p for p in all_props if in_range(p)]

    total      = len(all_props)
    vendidas   = [p for p in all_props if p["status"] == "vendido"]
    alquiladas = [p for p in all_props if p["status"] == "alquilado"]
    disponibles= [p for p in all_props if p["status"] == "disponible"]

    # Ingresos estimados
    ingresos_venta    = sum(p["price"] for p in vendidas)
    ingresos_alquiler = sum(p["price"] for p in alquiladas)

    # Agrupación por tipo
    by_type = {}
    for p in all_props:
        t = p["property_type"]
        by_type.setdefault(t, {"total": 0, "vendido": 0, "alquilado": 0})
        by_type[t]["total"] += 1
        if p["status"] in ("vendido", "alquilado"):
            by_type[t][p["status"]] += 1

    # Por ciudad
    by_city = {}
    for p in all_props:
        c = p.get("city") or "Sin ciudad"
        by_city[c] = by_city.get(c, 0) + 1

    return {
        "period":    {"from": str(date_from), "to": str(date_to)},
        "totals": {
            "propiedades":  total,
            "vendidas":     len(vendidas),
            "alquiladas":   len(alquiladas),
            "disponibles":  len(disponibles),
        },
        "revenue": {
            "ventas":    ingresos_venta,
            "alquileres": ingresos_alquiler,
            "total":     ingresos_venta + ingresos_alquiler,
        },
        "by_type": by_type,
        "by_city": by_city,
        "transactions": [
            {
                "id":         p["id"],
                "title":      p["title"],
                "type":       p["transaction"],
                "status":     p["status"],
                "price":      p["price"],
                "city":       p.get("city"),
                "created_at": p.get("created_at"),
            }
            for p in all_props
            if p["status"] in ("vendido", "alquilado")
        ],
    }

@app.get("/reports/transactions")
async def transactions_report(
    transaction: Optional[str] = Query(None, description="venta | alquiler"),
    user = Depends(get_admin)
):
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(f"{PROPERTIES_URL}/properties", params={"limit": 1000})
        resp.raise_for_status()
        items = resp.json().get("items", [])

    closed = [p for p in items if p["status"] in ("vendido", "alquilado")]

    if transaction == "venta":
        closed = [p for p in closed if p["transaction"] == "venta"]
    elif transaction == "alquiler":
        closed = [p for p in closed if p["transaction"] == "alquiler"]

    return {
        "total":  len(closed),
        "ventas": sum(1 for p in closed if p["transaction"] == "venta"),
        "alquileres": sum(1 for p in closed if p["transaction"] == "alquiler"),
        "items":  closed,
    }

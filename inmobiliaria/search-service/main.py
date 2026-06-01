from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import httpx, os
from typing import Optional

PROPERTIES_URL = os.getenv("PROPERTIES_SERVICE_URL", "http://properties-service:8002")

app = FastAPI(title="Search Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "search"}

@app.get("/search")
async def search(
    q:             Optional[str]   = Query(None, description="Texto libre"),
    city:          Optional[str]   = None,
    property_type: Optional[str]   = None,
    transaction:   Optional[str]   = None,
    price_min:     Optional[float] = None,
    price_max:     Optional[float] = None,
    bedrooms_min:  Optional[int]   = None,
    area_min:      Optional[float] = None,
    status:        Optional[str]   = "disponible",
    skip:          int             = 0,
    limit:         int             = 20,
):
    async with httpx.AsyncClient(timeout=5.0) as client:
        resp = await client.get(f"{PROPERTIES_URL}/properties",
                                params={"limit": 500})
        resp.raise_for_status()
        data = resp.json()

    items = data.get("items", [])

    # Filtros aplicados en memoria (en producción usar Elasticsearch/pg FTS)
    if q:
        q_lower = q.lower()
        items = [p for p in items
                 if q_lower in p["title"].lower()
                 or q_lower in (p.get("description") or "").lower()
                 or q_lower in (p.get("location") or "").lower()]

    if city:
        items = [p for p in items
                 if city.lower() in (p.get("city") or "").lower()]

    if property_type:
        items = [p for p in items if p["property_type"] == property_type]

    if transaction:
        items = [p for p in items if p["transaction"] == transaction]

    if status:
        items = [p for p in items if p["status"] == status]

    if price_min is not None:
        items = [p for p in items if p["price"] >= price_min]

    if price_max is not None:
        items = [p for p in items if p["price"] <= price_max]

    if bedrooms_min is not None:
        items = [p for p in items if (p.get("bedrooms") or 0) >= bedrooms_min]

    if area_min is not None:
        items = [p for p in items if (p.get("area_m2") or 0) >= area_min]

    total   = len(items)
    paged   = items[skip: skip + limit]
    return {"total": total, "skip": skip, "limit": limit, "items": paged}

from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse, StreamingResponse
import httpx, os

AUTH_URL       = os.getenv("AUTH_SERVICE_URL",       "http://auth-service:8001")
PROPERTIES_URL = os.getenv("PROPERTIES_SERVICE_URL", "http://properties-service:8002")
SEARCH_URL     = os.getenv("SEARCH_SERVICE_URL",     "http://search-service:8003")
CONTACT_URL    = os.getenv("CONTACT_SERVICE_URL",    "http://contact-service:8004")
REPORTS_URL    = os.getenv("REPORTS_SERVICE_URL",    "http://reports-service:8005")
SECRET_KEY     = os.getenv("SECRET_KEY", "secret")

app = FastAPI(title="API Gateway – Plataforma Inmobiliaria", version="1.0.0",
              docs_url="/docs", redoc_url="/redoc")
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])
bearer = HTTPBearer(auto_error=False)

async def proxy(request: Request, target_url: str):
    body = await request.body()
    params = dict(request.query_params)
    headers = {k: v for k, v in request.headers.items()
               if k.lower() not in ("host", "content-length")}
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.request(
            method=request.method,
            url=target_url,
            content=body,
            params=params,
            headers=headers,
        )
    try:
        data = resp.json()
    except Exception:
        data = resp.text
    return JSONResponse(content=data, status_code=resp.status_code)

@app.get("/health")
async def health():
    results = {}
    services = {
        "auth":       f"{AUTH_URL}/health",
        "properties": f"{PROPERTIES_URL}/health",
        "search":     f"{SEARCH_URL}/health",
        "contact":    f"{CONTACT_URL}/health",
        "reports":    f"{REPORTS_URL}/health",
    }
    async with httpx.AsyncClient(timeout=3.0) as client:
        for name, url in services.items():
            try:
                r = await client.get(url)
                results[name] = "ok" if r.status_code == 200 else "degraded"
            except Exception:
                results[name] = "down"
    overall = "ok" if all(v == "ok" for v in results.values()) else "degraded"
    return {"status": overall, "services": results}

@app.post("/auth/register")
async def register(request: Request):
    return await proxy(request, f"{AUTH_URL}/register")

@app.post("/auth/login")
async def login(request: Request):
    return await proxy(request, f"{AUTH_URL}/login")

@app.post("/auth/verify")
async def verify(request: Request):
    return await proxy(request, f"{AUTH_URL}/verify")

@app.get("/auth/me")
async def me(request: Request):
    return await proxy(request, f"{AUTH_URL}/users/me")

@app.get("/properties")
async def list_props(request: Request):
    return await proxy(request, f"{PROPERTIES_URL}/properties")

@app.get("/properties/{prop_id}")
async def get_prop(prop_id: str, request: Request):
    return await proxy(request, f"{PROPERTIES_URL}/properties/{prop_id}")

@app.post("/properties")
async def create_prop(request: Request):
    return await proxy(request, f"{PROPERTIES_URL}/properties")

@app.put("/properties/{prop_id}")
async def update_prop(prop_id: str, request: Request):
    return await proxy(request, f"{PROPERTIES_URL}/properties/{prop_id}")

@app.delete("/properties/{prop_id}")
async def delete_prop(prop_id: str, request: Request):
    return await proxy(request, f"{PROPERTIES_URL}/properties/{prop_id}")

@app.post("/properties/{prop_id}/images")
async def upload_images(prop_id: str, request: Request):
    return await proxy(request, f"{PROPERTIES_URL}/properties/{prop_id}/images")

@app.patch("/properties/{prop_id}/status")
async def change_status(prop_id: str, request: Request):
    return await proxy(request, f"{PROPERTIES_URL}/properties/{prop_id}/status")

@app.get("/search")
async def search(request: Request):
    return await proxy(request, f"{SEARCH_URL}/search")

@app.post("/inquiries")
async def create_inquiry(request: Request):
    return await proxy(request, f"{CONTACT_URL}/inquiries")

@app.get("/inquiries/agent")
async def agent_inquiries(request: Request):
    return await proxy(request, f"{CONTACT_URL}/inquiries/agent")

@app.get("/inquiries/client")
async def client_inquiries(request: Request):
    return await proxy(request, f"{CONTACT_URL}/inquiries/client")

@app.get("/inquiries/{inq_id}/messages")
async def get_messages(inq_id: str, request: Request):
    return await proxy(request, f"{CONTACT_URL}/inquiries/{inq_id}/messages")

@app.post("/inquiries/{inq_id}/messages")
async def send_message(inq_id: str, request: Request):
    return await proxy(request, f"{CONTACT_URL}/inquiries/{inq_id}/messages")

@app.patch("/inquiries/{inq_id}/read")
async def mark_read(inq_id: str, request: Request):
    return await proxy(request, f"{CONTACT_URL}/inquiries/{inq_id}/read")

@app.get("/reports/summary")
async def summary(request: Request):
    return await proxy(request, f"{REPORTS_URL}/reports/summary")

@app.get("/reports/transactions")
async def transactions(request: Request):
    return await proxy(request, f"{REPORTS_URL}/reports/transactions")

# ── Uploads – streaming de imágenes ──────────────────────────
@app.get("/uploads/{filename}")
async def get_upload(filename: str):
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(f"{PROPERTIES_URL}/uploads/{filename}")
        return StreamingResponse(
            resp.aiter_bytes(),
            media_type=resp.headers.get("content-type", "image/jpeg"),
            status_code=resp.status_code,
        )
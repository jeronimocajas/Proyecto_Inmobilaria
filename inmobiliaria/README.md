# Plataforma Inmobiliaria – DDD + Microservicios

**CECAR · Maestría en Ingeniería de Software**  
Cajas Pereira J.G. · Guzmán Barragán S.L. · Nieto Urueta C.A.

---

## Arquitectura

```
Cliente (React :3000)
        │
   API Gateway (:8000)  ← punto de entrada único
        │
  ┌─────┼────────┬──────────┬──────────┐
  │     │        │          │          │
Auth  Props   Search   Contact    Reports
:8001 :8002   :8003    :8004      :8005
  │     │        │          │          │
db_   db_      db_       db_        db_
auth  props   search   contact   reports
           (PostgreSQL 15)
```

---

## Requisitos previos

- Docker Desktop (o Docker Engine + Docker Compose v2)
- 4 GB RAM libres

---

## Levantar el proyecto

```bash
# 1. Clonar / descomprimir el proyecto
cd inmobiliaria

# 2. Levantar TODO con un solo comando
docker compose up --build

# La primera vez tarda ~3-5 min (descarga imágenes y compila React)
```

### URLs disponibles

| Servicio       | URL                          |
|---------------|------------------------------|
| Frontend       | http://localhost:3000        |
| API Gateway    | http://localhost:8000        |
| Swagger docs   | http://localhost:8000/docs   |
| Auth Service   | http://localhost:8001/docs   |
| Properties     | http://localhost:8002/docs   |
| Search         | http://localhost:8003/docs   |
| Contact        | http://localhost:8004/docs   |
| Reports        | http://localhost:8005/docs   |
| PgAdmin        | http://localhost:5050        |

**PgAdmin**: email `admin@inmobiliaria.com` / password `admin`

---

## Primer uso (seed manual vía Swagger)

1. Abrir `http://localhost:8000/docs`
2. **POST /auth/register** → crear agente:
   ```json
   { "email":"agente@test.com", "full_name":"Ana García",
     "password":"123456", "role":"agente" }
   ```
3. **POST /auth/login** → copiar el `access_token`
4. Clic en **Authorize** (candado) → pegar el token
5. **POST /properties** → crear propiedades
6. Abrir `http://localhost:3000` y explorar

---

## Historias de usuario implementadas

| HU    | Descripción                        | Servicio           |
|-------|------------------------------------|--------------------|
| HU-06 | Acceso multiplataforma (web/móvil) | Gateway + React    |
| HU-01 | Gestión de anuncios                | properties-service |
| HU-02 | Filtros de búsqueda                | search-service     |
| HU-04 | Interacción agente-cliente         | contact-service    |
| HU-03 | Visualización detallada            | Frontend React     |
| HU-05 | Reportes de negocio                | reports-service    |

---

## Comandos útiles

```bash
# Ver logs de un servicio
docker compose logs -f auth-service

# Parar todo
docker compose down

# Parar y borrar volúmenes (reset DB)
docker compose down -v

# Reconstruir solo un servicio
docker compose up --build properties-service
```

---

## Variables de entorno

Todas las variables están en `docker-compose.yml`.  
Para producción, usar un archivo `.env` y nunca exponer `SECRET_KEY`.

---

## Estructura del proyecto

```
inmobiliaria/
├── docker-compose.yml
├── gateway/            API Gateway FastAPI
├── auth-service/       Autenticación y JWT
├── properties-service/ CRUD de propiedades
├── search-service/     Motor de búsqueda
├── contact-service/    Mensajería agente-cliente
├── reports-service/    Reportes de negocio
└── frontend/           React (web responsive)
```

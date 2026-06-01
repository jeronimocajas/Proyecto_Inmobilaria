FROM python:3.11-slim
WORKDIR /app
RUN pip install --no-cache-dir --timeout=300 --retries=10 fastapi uvicorn[standard]
RUN pip install --no-cache-dir --timeout=300 --retries=10 sqlalchemy psycopg2-binary
RUN pip install --no-cache-dir --timeout=300 --retries=10 python-jose[cryptography] pydantic
RUN pip install --no-cache-dir --timeout=300 --retries=10 python-multipart aiofiles
COPY . .
RUN mkdir -p /app/uploads
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8002"]
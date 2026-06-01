FROM python:3.11-slim
WORKDIR /app
RUN pip install --no-cache-dir --timeout=300 --retries=10 fastapi uvicorn[standard]
RUN pip install --no-cache-dir --timeout=300 --retries=10 sqlalchemy psycopg2-binary
RUN pip install --no-cache-dir --timeout=300 --retries=10 python-jose[cryptography] pydantic
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8004"]
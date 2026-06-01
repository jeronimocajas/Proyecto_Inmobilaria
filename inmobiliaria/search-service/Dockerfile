FROM python:3.11-slim
WORKDIR /app
RUN pip install --no-cache-dir --timeout=300 --retries=10 fastapi uvicorn[standard] httpx
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8003"]
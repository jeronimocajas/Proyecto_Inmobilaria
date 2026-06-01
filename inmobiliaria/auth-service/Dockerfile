FROM python:3.11-slim
WORKDIR /app
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple fastapi uvicorn[standard]
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple sqlalchemy psycopg2-binary
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple "passlib==1.7.4" "bcrypt==4.0.1"
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple python-jose[cryptography]
RUN pip install --no-cache-dir -i https://pypi.tuna.tsinghua.edu.cn/simple "pydantic[email]"
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
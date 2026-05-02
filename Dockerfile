FROM python:3.11-slim

WORKDIR /app

# Copy dependencies first for caching
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application
COPY . .

# Cloud Run sets the PORT environment variable (default 8080)
# We start uvicorn on 0.0.0.0 and the port specified by the environment
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8080}"]

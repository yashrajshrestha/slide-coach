FROM python:3.11-slim

# LibreOffice (headless) powers PPTX -> PDF conversion; fonts for decent rendering.
RUN apt-get update && apt-get install -y --no-install-recommends \
      libreoffice-impress \
      fonts-dejavu \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

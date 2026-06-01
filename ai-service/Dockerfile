# Stage 1: Build and Train Model
FROM python:3.10-slim

WORKDIR /app

# Install build dependencies and libgomp1 (essential for LightGBM)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Copy and install python requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code and dataset
COPY . .

# Run model training during the build process to guarantee saved_models/best_model.pkl exists
RUN python training/train.py

EXPOSE 8000

# Run with unbuffered output
ENV PYTHONUNBUFFERED=1

CMD ["python", "run.py"]

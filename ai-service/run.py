#!/usr/bin/env python3
"""
NammaTraffic AI Service - Startup Entry Point
==============================================
Run this script from the ai-service/ directory to start the FastAPI server.

Usage:
    cd "NammaTraffic AI/ai-service"
    python run.py

Or with uvicorn directly:
    uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
"""

import os
import sys
from pathlib import Path
import uvicorn

# Force UTF-8 encoding for standard output on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

# Ensure ai-service/ is in the Python path
_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(_DIR))

if __name__ == "__main__":
    host = os.getenv("SERVICE_HOST", "0.0.0.0")
    port = int(os.getenv("SERVICE_PORT", "8000"))
    debug = os.getenv("DEBUG", "false").lower() == "true"

    print(f"🚦 Starting NammaTraffic AI Service on http://{host}:{port}")
    print(f"   Docs: http://localhost:{port}/docs")
    print(f"   ReDoc: http://localhost:{port}/redoc")

    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=debug,
        log_level="info",
    )

#!/usr/bin/env python3
"""
Run the FastAPI backend server
"""
import uvicorn
import os
import sys
from pathlib import Path

# Add backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

if __name__ == "__main__":
    # Set environment variables with defaults
    os.environ.setdefault("OPENAI_API_KEY", "your-openai-api-key-here")
    
    # Run the FastAPI server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        reload_dirs=[str(backend_dir)]
    )
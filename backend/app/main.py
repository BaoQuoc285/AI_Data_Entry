from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import engine, Base
from app.routers import cv
from app.config import get_settings
import os

settings = get_settings()

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CV Storage API",
    description="API để quản lý CV",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

upload_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), settings.upload_dir)
if not os.path.exists(upload_path):
    os.makedirs(upload_path)
    
app.mount("/uploads", StaticFiles(directory=upload_path), name="uploads")

app.include_router(cv.router, prefix="/api", tags=["CVs"])


@app.get("/")
def root():
    return {"message": "CV Storage API", "docs": "/docs"}

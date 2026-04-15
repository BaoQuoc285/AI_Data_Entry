import os
import uuid
from fastapi import UploadFile
from app.config import get_settings

settings = get_settings()

ALLOWED_EXTENSIONS = {
    "pdf": "pdfs",
    "doc": "docs",
    "docx": "docs",
    "png": "images",
    "jpg": "images",
    "jpeg": "images"
}


def get_file_extension(filename: str) -> str:
    return filename.rsplit(".", 1)[-1].lower() if "." in filename else ""


def is_allowed_file(filename: str) -> bool:
    ext = get_file_extension(filename)
    return ext in ALLOWED_EXTENSIONS


async def save_upload_file(file: UploadFile) -> tuple[str, str]:
    ext = get_file_extension(file.filename)
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"File type .{ext} is not allowed")
    
    folder = ALLOWED_EXTENSIONS[ext]
    unique_filename = f"{uuid.uuid4()}.{ext}"
    
    base_path = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    upload_path = os.path.join(base_path, settings.upload_dir, folder)
    
    if not os.path.exists(upload_path):
        os.makedirs(upload_path)
    
    file_path = os.path.join(upload_path, unique_filename)
    
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    
    relative_path = f"{folder}/{unique_filename}"
    return relative_path, ext


def delete_file(file_path: str) -> bool:
    if not file_path:
        return False
        
    base_path = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    full_path = os.path.join(base_path, settings.upload_dir, file_path)
    
    if os.path.exists(full_path):
        os.remove(full_path)
        return True
    return False


def get_full_file_path(relative_path: str) -> str:
    base_path = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    return os.path.join(base_path, settings.upload_dir, relative_path)

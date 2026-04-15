from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, Body
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import Optional, List
from datetime import date
from pydantic import BaseModel

from app.database import get_db
from app.schemas.cv import CVCreate, CVUpdate, CVResponse, CVListResponse, StatsResponse
from app.services import cv_service
from app.utils.file_handler import save_upload_file, delete_file, get_full_file_path, is_allowed_file

router = APIRouter()


class CVImportData(BaseModel):
    full_name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    position: Optional[str] = None
    experience: Optional[str] = None
    school: Optional[str] = None
    birth_date: Optional[str] = None
    cv_file_url: Optional[str] = None


class CVBulkImport(BaseModel):
    cvs: List[CVImportData]
    source: Optional[str] = "goclaw"


@router.get("/stats", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    return cv_service.get_stats(db)


@router.post("/cvs/import", response_model=CVResponse)
def import_single_cv(
    data: CVImportData,
    db: Session = Depends(get_db)
):
    """
    Import một CV từ GoClaw hoặc hệ thống bên ngoài.
    GoClaw gọi API này sau khi phân tích xong CV.
    """
    parsed_birth_date = None
    if data.birth_date:
        try:
            parsed_birth_date = date.fromisoformat(data.birth_date)
        except ValueError:
            pass
    
    cv_data = CVCreate(
        full_name=data.full_name,
        phone=data.phone,
        email=data.email,
        role=data.role,
        position=data.position,
        experience=data.experience,
        school=data.school,
        birth_date=parsed_birth_date
    )
    
    return cv_service.create_cv(db, cv_data, None, None)


@router.post("/cvs/import/bulk")
def import_bulk_cvs(
    data: CVBulkImport,
    db: Session = Depends(get_db)
):
    """
    Import nhiều CV cùng lúc từ GoClaw.
    """
    imported = []
    errors = []
    
    for idx, cv_item in enumerate(data.cvs):
        try:
            parsed_birth_date = None
            if cv_item.birth_date:
                try:
                    parsed_birth_date = date.fromisoformat(cv_item.birth_date)
                except ValueError:
                    pass
            
            cv_data = CVCreate(
                full_name=cv_item.full_name,
                phone=cv_item.phone,
                email=cv_item.email,
                role=cv_item.role,
                position=cv_item.position,
                experience=cv_item.experience,
                school=cv_item.school,
                birth_date=parsed_birth_date
            )
            
            new_cv = cv_service.create_cv(db, cv_data, None, None)
            imported.append({"id": new_cv.id, "full_name": new_cv.full_name})
        except Exception as e:
            errors.append({"index": idx, "error": str(e)})
    
    return {
        "success": len(imported),
        "failed": len(errors),
        "imported": imported,
        "errors": errors,
        "source": data.source
    }


@router.get("/roles")
def get_roles(db: Session = Depends(get_db)):
    return cv_service.get_all_roles(db)


@router.get("/positions")
def get_positions(db: Session = Depends(get_db)):
    return cv_service.get_all_positions(db)


@router.get("/cvs", response_model=CVListResponse)
def get_cvs(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    role: Optional[str] = None,
    position: Optional[str] = None,
    db: Session = Depends(get_db)
):
    result = cv_service.get_cvs(db, page, page_size, search, role, position)
    return result


@router.get("/cvs/{cv_id}", response_model=CVResponse)
def get_cv(cv_id: int, db: Session = Depends(get_db)):
    cv = cv_service.get_cv_by_id(db, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")
    return cv


@router.post("/cvs", response_model=CVResponse)
async def create_cv(
    full_name: str = Form(...),
    phone: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    role: Optional[str] = Form(None),
    position: Optional[str] = Form(None),
    experience: Optional[str] = Form(None),
    school: Optional[str] = Form(None),
    birth_date: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    file_path = None
    file_type = None
    
    if file and file.filename:
        if not is_allowed_file(file.filename):
            raise HTTPException(
                status_code=400,
                detail="File type not allowed. Allowed: pdf, doc, docx, png, jpg, jpeg"
            )
        file_path, file_type = await save_upload_file(file)
    
    parsed_birth_date = None
    if birth_date:
        try:
            parsed_birth_date = date.fromisoformat(birth_date)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid birth_date format. Use YYYY-MM-DD")
    
    cv_data = CVCreate(
        full_name=full_name,
        phone=phone,
        email=email,
        role=role if role and role.strip() else None,
        position=position if position and position.strip() else None,
        experience=experience,
        school=school,
        birth_date=parsed_birth_date
    )
    
    return cv_service.create_cv(db, cv_data, file_path, file_type)


@router.put("/cvs/{cv_id}", response_model=CVResponse)
async def update_cv(
    cv_id: int,
    full_name: Optional[str] = Form(None),
    phone: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    role: Optional[str] = Form(None),
    position: Optional[str] = Form(None),
    experience: Optional[str] = Form(None),
    school: Optional[str] = Form(None),
    birth_date: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    remove_file: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    existing_cv = cv_service.get_cv_by_id(db, cv_id)
    if not existing_cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    file_path = None
    file_type = None
    should_remove_file = remove_file == 'true'
    
    if should_remove_file and existing_cv.cv_file_path:
        delete_file(existing_cv.cv_file_path)
        file_path = ""
        file_type = ""
    elif file and file.filename:
        if not is_allowed_file(file.filename):
            raise HTTPException(
                status_code=400,
                detail="File type not allowed. Allowed: pdf, doc, docx, png, jpg, jpeg"
            )
        if existing_cv.cv_file_path:
            delete_file(existing_cv.cv_file_path)
        file_path, file_type = await save_upload_file(file)
    
    parsed_birth_date = None
    if birth_date and birth_date.strip():
        try:
            parsed_birth_date = date.fromisoformat(birth_date)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid birth_date format. Use YYYY-MM-DD")
    
    update_dict = {}
    if full_name and full_name.strip():
        update_dict['full_name'] = full_name
    if phone is not None:
        update_dict['phone'] = phone if phone.strip() else None
    if email is not None:
        update_dict['email'] = email if email.strip() else None
    if role is not None:
        update_dict['role'] = role if role.strip() else None
    if position is not None:
        update_dict['position'] = position if position.strip() else None
    if experience is not None:
        update_dict['experience'] = experience if experience.strip() else None
    if school is not None:
        update_dict['school'] = school if school.strip() else None
    if birth_date is not None:
        update_dict['birth_date'] = parsed_birth_date
    
    cv_data = CVUpdate(**update_dict)
    
    updated_cv = cv_service.update_cv(db, cv_id, cv_data, file_path, file_type)
    return updated_cv


@router.delete("/cvs/{cv_id}")
def delete_cv(cv_id: int, db: Session = Depends(get_db)):
    existing_cv = cv_service.get_cv_by_id(db, cv_id)
    if not existing_cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    if existing_cv.cv_file_path:
        delete_file(existing_cv.cv_file_path)
    
    cv_service.delete_cv(db, cv_id)
    return {"message": "CV deleted successfully"}


@router.get("/cvs/{cv_id}/download")
def download_cv_file(cv_id: int, db: Session = Depends(get_db)):
    cv = cv_service.get_cv_by_id(db, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    if not cv.cv_file_path:
        raise HTTPException(status_code=404, detail="No file attached to this CV")
    
    file_path = get_full_file_path(cv.cv_file_path)
    
    return FileResponse(
        path=file_path,
        filename=f"{cv.full_name}_cv.{cv.cv_file_type}",
        media_type="application/octet-stream"
    )


@router.get("/cvs/{cv_id}/preview")
def preview_cv_file(cv_id: int, db: Session = Depends(get_db)):
    cv = cv_service.get_cv_by_id(db, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    if not cv.cv_file_path:
        raise HTTPException(status_code=404, detail="No file attached to this CV")
    
    file_path = get_full_file_path(cv.cv_file_path)
    
    content_types = {
        "pdf": "application/pdf",
        "png": "image/png",
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "doc": "application/msword",
        "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }
    
    media_type = content_types.get(cv.cv_file_type, "application/octet-stream")
    
    return FileResponse(
        path=file_path,
        media_type=media_type
    )

from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class CVBase(BaseModel):
    full_name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    position: Optional[str] = None
    experience: Optional[str] = None
    school: Optional[str] = None
    birth_date: Optional[date] = None


class CVCreate(CVBase):
    pass


class CVUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    position: Optional[str] = None
    experience: Optional[str] = None
    school: Optional[str] = None
    birth_date: Optional[date] = None


class CVResponse(CVBase):
    id: int
    cv_file_path: Optional[str] = None
    cv_file_type: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class CVListResponse(BaseModel):
    items: list[CVResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class StatsResponse(BaseModel):
    total_cvs: int
    today_cvs: int
    cvs_by_position: dict[str, int]
    cvs_by_role: dict[str, int]
    recent_cvs: list[CVResponse]

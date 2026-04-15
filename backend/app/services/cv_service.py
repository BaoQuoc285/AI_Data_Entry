from sqlalchemy.orm import Session
from sqlalchemy import or_, func, cast, Date
from app.models.cv import CV
from app.schemas.cv import CVCreate, CVUpdate
from typing import Optional
import math
from datetime import date, datetime


def get_cvs(
    db: Session,
    page: int = 1,
    page_size: int = 10,
    search: Optional[str] = None,
    role: Optional[str] = None,
    position: Optional[str] = None
):
    query = db.query(CV)
    
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                CV.full_name.ilike(search_filter),
                CV.email.ilike(search_filter),
                CV.phone.ilike(search_filter),
                CV.school.ilike(search_filter)
            )
        )
    
    if role:
        query = query.filter(CV.role == role)
    
    if position:
        query = query.filter(CV.position == position)
    
    total = query.count()
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    
    items = query.order_by(CV.created_at.desc())\
        .offset((page - 1) * page_size)\
        .limit(page_size)\
        .all()
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }


def get_stats(db: Session):
    total_cvs = db.query(CV).count()
    
    today = date.today()
    today_cvs = db.query(CV).filter(
        cast(CV.created_at, Date) == today
    ).count()
    
    positions = db.query(CV.position, func.count(CV.id))\
        .filter(CV.position.isnot(None))\
        .group_by(CV.position)\
        .all()
    cvs_by_position = {p[0]: p[1] for p in positions if p[0]}
    
    roles = db.query(CV.role, func.count(CV.id))\
        .filter(CV.role.isnot(None))\
        .group_by(CV.role)\
        .all()
    cvs_by_role = {r[0]: r[1] for r in roles if r[0]}
    
    recent_cvs = db.query(CV)\
        .order_by(CV.created_at.desc())\
        .limit(5)\
        .all()
    
    return {
        "total_cvs": total_cvs,
        "today_cvs": today_cvs,
        "cvs_by_position": cvs_by_position,
        "cvs_by_role": cvs_by_role,
        "recent_cvs": recent_cvs
    }


def get_all_roles(db: Session) -> list[str]:
    roles = db.query(CV.role).filter(CV.role.isnot(None)).distinct().all()
    return [r[0] for r in roles if r[0]]


def get_all_positions(db: Session) -> list[str]:
    positions = db.query(CV.position).filter(CV.position.isnot(None)).distinct().all()
    return [p[0] for p in positions if p[0]]


def get_cv_by_id(db: Session, cv_id: int) -> Optional[CV]:
    return db.query(CV).filter(CV.id == cv_id).first()


def create_cv(
    db: Session,
    cv_data: CVCreate,
    file_path: Optional[str] = None,
    file_type: Optional[str] = None
) -> CV:
    db_cv = CV(
        full_name=cv_data.full_name,
        phone=cv_data.phone,
        email=cv_data.email,
        role=cv_data.role,
        position=cv_data.position,
        experience=cv_data.experience,
        school=cv_data.school,
        birth_date=cv_data.birth_date,
        cv_file_path=file_path,
        cv_file_type=file_type
    )
    db.add(db_cv)
    db.commit()
    db.refresh(db_cv)
    return db_cv


def update_cv(
    db: Session,
    cv_id: int,
    cv_data: CVUpdate,
    file_path: Optional[str] = None,
    file_type: Optional[str] = None
) -> Optional[CV]:
    db_cv = get_cv_by_id(db, cv_id)
    if not db_cv:
        return None
    
    update_data = cv_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_cv, field, value)
    
    if file_path is not None:
        if file_path == "":
            db_cv.cv_file_path = None
            db_cv.cv_file_type = None
        else:
            db_cv.cv_file_path = file_path
            db_cv.cv_file_type = file_type
    
    db.commit()
    db.refresh(db_cv)
    return db_cv


def delete_cv(db: Session, cv_id: int) -> bool:
    db_cv = get_cv_by_id(db, cv_id)
    if not db_cv:
        return False
    
    db.delete(db_cv)
    db.commit()
    return True

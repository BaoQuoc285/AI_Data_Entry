from sqlalchemy import Column, Integer, String, Text, Date, DateTime
from sqlalchemy.sql import func
from app.database import Base


class CV(Base):
    __tablename__ = "cvs"
    
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=True)
    email = Column(String(255), nullable=True)
    role = Column(String(100), nullable=True)
    position = Column(String(100), nullable=True)
    experience = Column(Text, nullable=True)
    school = Column(String(255), nullable=True)
    birth_date = Column(Date, nullable=True)
    cv_file_path = Column(String(500), nullable=True)
    cv_file_type = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

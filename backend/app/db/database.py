from sqlalchemy import create_engine, Column, Integer, String, Float, Date, JSON, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime


SQLALCHEMY_DATABASE_URL = "sqlite:///./ovia.db"


engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    password = Column(String)
    
    period_entries = relationship("PeriodEntry", back_populates="user")
    wellness_entries = relationship("WellnessEntry", back_populates="user")


class PeriodEntry(Base):
    __tablename__ = "period_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(String, index=True)
    flow = Column(String)
    cramps = Column(Integer)
    symptoms = Column(JSON)
    notes = Column(String, nullable=True)
    
    user = relationship("User", back_populates="period_entries")


class WellnessEntry(Base):
    __tablename__ = "wellness_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    date = Column(String, index=True)
    
    # Updated wellness metrics to match frontend
    mood = Column(String)                    # happy, good, okay, sad, stressed
    energy_level = Column(Integer)           # 1-10 scale
    sleep_hours = Column(Float)              # hours
    sleep_quality = Column(String)           # excellent, good, fair, poor
    water_intake = Column(Integer)           # glasses
    exercise_minutes = Column(Integer)       # minutes
    stress_level = Column(Integer)           # 1-10 scale
    notes = Column(Text, nullable=True)      # notes/reflections
    
    user = relationship("User", back_populates="wellness_entries")


# Create tables
Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
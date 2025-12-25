from sqlalchemy import Column, Integer, String, Boolean, JSON
from app.db.database import Base

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True)
    age = Column(Integer)
    height_cm = Column(Integer)
    weight_kg = Column(Integer)
    state_city = Column(String, nullable=True)
    cycle_regular = Column(Boolean, default=True)
    known_conditions = Column(JSON)

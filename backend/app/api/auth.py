from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from typing import Dict
import secrets

router = APIRouter()

# Simple in-memory storage
users_db: Dict[str, dict] = {}

# Models
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Simplified signup (no password hashing for now)
@router.post("/signup")
async def signup(user_data: UserSignup):
    # Check if user exists
    if user_data.email in users_db:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Store user (password as is - we'll add hashing later)
    users_db[user_data.email] = {
        "name": user_data.name,
        "email": user_data.email,
        "password": user_data.password
    }
    
    # Generate simple token
    token = secrets.token_urlsafe(32)
    
    return {
        "token": token,
        "user": {
            "name": user_data.name,
            "email": user_data.email
        }
    }

@router.post("/login")
async def login(credentials: UserLogin):
    # Check if user exists
    if credentials.email not in users_db:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    user = users_db[credentials.email]
    
    # Check password
    if user["password"] != credentials.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Generate token
    token = secrets.token_urlsafe(32)
    
    return {
        "token": token,
        "user": {
            "name": user["name"],
            "email": user["email"]
        }
    }

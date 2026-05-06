import json
import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr

router = APIRouter()

USERS_FILE = os.path.join(os.path.dirname(__file__), "../users.json")

class LoginRequest(BaseModel):
    email: str
    password: str

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    contactNumber: str

def get_users():
    if not os.path.exists(USERS_FILE):
        return []
    with open(USERS_FILE, "r") as f:
        return json.load(f)

def save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=2)

from sqlalchemy.orm import Session
from lib.db import get_db
from lib.models import User
from fastapi import Depends

@router.post("/login")
async def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="Account not found, please sign up first.")
    
    if user.password != req.password:
        raise HTTPException(status_code=401, detail="Invalid password.")
    
    return {"success": True, "user": {"email": user.email, "name": user.name}}

@router.post("/signup")
async def signup(req: SignupRequest, db: Session = Depends(get_db)):
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters long.")
    
    existing_user = db.query(User).filter(User.email == req.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="You already have an account, please login.")
    
    new_user = User(
        name=req.name,
        email=req.email,
        password=req.password,
        goal="General Mastery" # Default goal, can be customized
    )
    db.add(new_user)
    db.commit()
    
    return {"success": True}

class UpdateProfileRequest(BaseModel):
    email: str
    goal: str

@router.post("/profile-goal")
@router.post("/update-profile")
async def update_profile(req: UpdateProfileRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.goal = req.goal
    db.commit()
    return {"success": True, "goal": user.goal}

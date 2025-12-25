from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from datetime import datetime, timedelta
from typing import Optional, List
from sqlalchemy.orm import Session
from app.db.database import get_db, PeriodEntry, User

router = APIRouter()

class PeriodEntryModel(BaseModel):
    date: str
    flow: str
    cramps: int
    symptoms: List[str]
    notes: Optional[str] = ""

@router.post("/period/track")
async def track_period(entry: PeriodEntryModel, db: Session = Depends(get_db), user_email: str = "test@example.com"):
    """Track a single day's period data"""
    
    # Get or create user
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        user = User(email=user_email, name="Test User", password="")
        db.add(user)
        db.commit()
        db.refresh(user)
    
    # Check if entry exists for this date
    existing = db.query(PeriodEntry).filter(
        PeriodEntry.user_id == user.id,
        PeriodEntry.date == entry.date
    ).first()
    
    if existing:
        # Update existing entry
        existing.flow = entry.flow
        existing.cramps = entry.cramps
        existing.symptoms = entry.symptoms
        existing.notes = entry.notes
    else:
        # Create new entry
        new_entry = PeriodEntry(
            user_id=user.id,
            date=entry.date,
            flow=entry.flow,
            cramps=entry.cramps,
            symptoms=entry.symptoms,
            notes=entry.notes
        )
        db.add(new_entry)
    
    db.commit()
    
    return {
        "success": True,
        "message": "Period data tracked successfully!",
        "entry": entry.dict()
    }

@router.get("/period/history")
async def get_period_history(db: Session = Depends(get_db), user_email: str = "test@example.com"):
    """Get all period tracking history"""
    
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        return {
            "entries": [],
            "cycles": [],
            "statistics": {
                "average_cycle_length": 28,
                "average_period_length": 5,
                "tracked_cycles": 0
            }
        }
    
    entries = db.query(PeriodEntry).filter(PeriodEntry.user_id == user.id).all()
    
    entries_dict = [
        {
            "date": e.date,
            "flow": e.flow,
            "cramps": e.cramps,
            "symptoms": e.symptoms,
            "notes": e.notes
        }
        for e in entries
    ]
    
    entries_sorted = sorted(entries_dict, key=lambda x: x["date"], reverse=True)
    
    cycles = calculate_cycles(entries_dict)
    stats = calculate_statistics(cycles)
    
    return {
        "entries": entries_sorted,
        "cycles": cycles,
        "statistics": stats
    }

@router.get("/period/predict")
async def predict_next_period(db: Session = Depends(get_db), user_email: str = "test@example.com"):
    """Predict next period based on tracking history"""
    
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        return {
            "next_period_date": None,
            "confidence": "low",
            "message": "Track at least 2 cycles for predictions"
        }
    
    entries = db.query(PeriodEntry).filter(PeriodEntry.user_id == user.id).all()
    
    if len(entries) < 3:
        return {
            "next_period_date": None,
            "confidence": "low",
            "message": "Track at least 3 days for predictions",
            "average_cycle_length": 28
        }
    
    entries_dict = [
        {"date": e.date, "flow": e.flow, "cramps": e.cramps, "symptoms": e.symptoms}
        for e in entries
    ]
    
    cycles = calculate_cycles(entries_dict)
    
    if len(cycles) < 1:
        # Use most recent entry to estimate
        latest_entry = max(entries_dict, key=lambda x: x["date"])
        latest_date = datetime.strptime(latest_entry["date"], "%Y-%m-%d")
        next_period = latest_date + timedelta(days=28)
        
        return {
            "next_period_date": next_period.strftime("%Y-%m-%d"),
            "confidence": "low",
            "average_cycle_length": 28,
            "message": "Prediction based on standard 28-day cycle"
        }
    
    # Calculate average cycle length
    cycle_lengths = [c["length"] for c in cycles if c["length"] and c["length"] > 0]
    avg_cycle = sum(cycle_lengths) / len(cycle_lengths) if cycle_lengths else 28
    
    # Get last cycle start
    last_cycle = cycles[0]
    last_start = datetime.strptime(last_cycle["start_date"], "%Y-%m-%d")
    
    # Predict next period
    next_period = last_start + timedelta(days=int(avg_cycle))
    
    # Calculate fertile window (ovulation ~ 14 days before next period)
    ovulation_date = next_period - timedelta(days=14)
    fertile_start = ovulation_date - timedelta(days=4)
    fertile_end = ovulation_date + timedelta(days=1)
    
    return {
        "next_period_date": next_period.strftime("%Y-%m-%d"),
        "confidence": "high" if len(cycles) >= 3 else "medium",
        "average_cycle_length": int(avg_cycle),
        "fertile_window": {
            "start": fertile_start.strftime("%Y-%m-%d"),
            "end": fertile_end.strftime("%Y-%m-%d")
        },
        "message": f"Based on {len(cycles)} tracked cycles"
    }

@router.get("/period/current-phase")
async def get_current_phase(db: Session = Depends(get_db), user_email: str = "test@example.com"):
    """Get current cycle phase"""
    
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        return {"phase": "Unknown", "description": "Start tracking to see your phase", "day_of_cycle": 0}
    
    entries = db.query(PeriodEntry).filter(PeriodEntry.user_id == user.id).all()
    
    if not entries:
        return {"phase": "Unknown", "description": "Start tracking to see your phase", "day_of_cycle": 0}
    
    # Get most recent period start (medium or heavy flow)
    period_starts = [
        e for e in entries 
        if e.flow in ["medium", "heavy"]
    ]
    
    if not period_starts:
        return {"phase": "Unknown", "description": "Track your period to see cycle phase", "day_of_cycle": 0}
    
    latest_period = max(period_starts, key=lambda x: x.date)
    period_start = datetime.strptime(latest_period.date, "%Y-%m-%d")
    today = datetime.now()
    days_since_period = (today - period_start).days
    
    # Determine phase
    if days_since_period <= 5:
        phase = "Menstrual Phase"
        description = "Your period is here. Rest, stay hydrated, and be gentle with yourself. 🌸"
    elif days_since_period <= 13:
        phase = "Follicular Phase"
        description = "Energy levels rising! Great time for new projects and exercise. ✨"
    elif days_since_period <= 17:
        phase = "Ovulation Phase"
        description = "Peak fertility. You might feel confident and social! 🌟"
    else:
        phase = "Luteal Phase"
        description = "Prepare for your next period. Focus on self-care and rest. 💜"
    
    return {
        "phase": phase,
        "description": description,
        "day_of_cycle": days_since_period + 1
    }

@router.delete("/period/track/{date}")
async def delete_period_entry(date: str, db: Session = Depends(get_db), user_email: str = "test@example.com"):
    """Delete a period entry"""
    
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    entry = db.query(PeriodEntry).filter(
        PeriodEntry.user_id == user.id,
        PeriodEntry.date == date
    ).first()
    
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    
    db.delete(entry)
    db.commit()
    
    return {
        "success": True,
        "message": "Entry deleted successfully"
    }


def calculate_cycles(entries):
    """Calculate period cycles from entries"""
    if not entries:
        return []
    
    sorted_entries = sorted(entries, key=lambda x: x["date"])
    cycles = []
    current_cycle_start = None
    
    for i, entry in enumerate(sorted_entries):
        if entry["flow"] in ["medium", "heavy"] and not current_cycle_start:
            current_cycle_start = entry["date"]
        
        if current_cycle_start and i < len(sorted_entries) - 1:
            next_entry = sorted_entries[i + 1]
            days_diff = (datetime.strptime(next_entry["date"], "%Y-%m-%d") - 
                        datetime.strptime(entry["date"], "%Y-%m-%d")).days
            
            if days_diff > 20 and next_entry["flow"] in ["medium", "heavy"]:
                cycle_length = (datetime.strptime(next_entry["date"], "%Y-%m-%d") - 
                              datetime.strptime(current_cycle_start, "%Y-%m-%d")).days
                cycles.append({
                    "start_date": current_cycle_start,
                    "end_date": entry["date"],
                    "length": cycle_length
                })
                current_cycle_start = next_entry["date"]
    
    return cycles

def calculate_statistics(cycles):
    """Calculate statistics from cycles"""
    if not cycles:
        return {
            "average_cycle_length": 28,
            "average_period_length": 5,
            "tracked_cycles": 0
        }
    
    cycle_lengths = [c["length"] for c in cycles if c["length"] and c["length"] > 0]
    avg_cycle = sum(cycle_lengths) / len(cycle_lengths) if cycle_lengths else 28
    
    return {
        "average_cycle_length": int(avg_cycle),
        "average_period_length": 5,
        "tracked_cycles": len(cycles)
    }

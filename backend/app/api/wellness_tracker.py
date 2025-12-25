from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timedelta
from app.db.database import get_db
from app.db.database import User, WellnessEntry

router = APIRouter()

class WellnessInput(BaseModel):
    date: str
    mood: str
    energy_level: int
    sleep_hours: float
    sleep_quality: str
    water_intake: int
    exercise_minutes: int
    stress_level: int
    notes: Optional[str] = ""

@router.post("/wellness/track")
async def track_wellness(
    data: WellnessInput,
    db: Session = Depends(get_db),
    user_email: str = Query("test@example.com")
):
    """Track daily wellness metrics"""
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Check if entry exists for this date
    existing = db.query(WellnessEntry).filter(
        WellnessEntry.user_id == user.id,
        WellnessEntry.date == data.date
    ).first()

    if existing:
        # Update existing entry
        existing.mood = data.mood
        existing.energy_level = data.energy_level
        existing.sleep_hours = data.sleep_hours
        existing.sleep_quality = data.sleep_quality
        existing.water_intake = data.water_intake
        existing.exercise_minutes = data.exercise_minutes
        existing.stress_level = data.stress_level
        existing.notes = data.notes
    else:
        # Create new entry
        entry = WellnessEntry(
            user_id=user.id,
            date=data.date,
            mood=data.mood,
            energy_level=data.energy_level,
            sleep_hours=data.sleep_hours,
            sleep_quality=data.sleep_quality,
            water_intake=data.water_intake,
            exercise_minutes=data.exercise_minutes,
            stress_level=data.stress_level,
            notes=data.notes
        )
        db.add(entry)

    db.commit()

    return {
        "success": True,
        "message": "Wellness data tracked successfully",
        "date": data.date
    }

@router.get("/wellness/history")
async def get_wellness_history(
    db: Session = Depends(get_db),
    user_email: str = Query("test@example.com"),
    days: int = Query(30)
):
    """Get wellness history for the last N days"""
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    entries = db.query(WellnessEntry).filter(
        WellnessEntry.user_id == user.id
    ).order_by(WellnessEntry.date.desc()).limit(days).all()

    history = []
    for entry in entries:
        history.append({
            "id": entry.id,  # Add this for delete
            "date": entry.date,
            "mood": entry.mood,
            "energy_level": entry.energy_level,
            "sleep_hours": entry.sleep_hours,
            "sleep_quality": entry.sleep_quality,
            "water_intake": entry.water_intake,
            "exercise_minutes": entry.exercise_minutes,
            "stress_level": entry.stress_level,
            "notes": entry.notes
        })

    return {"history": history}

@router.get("/wellness/stats")
async def get_wellness_stats(
    db: Session = Depends(get_db),
    user_email: str = Query("test@example.com")
):
    """Get wellness statistics and insights"""
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Get last 30 days
    entries = db.query(WellnessEntry).filter(
        WellnessEntry.user_id == user.id
    ).order_by(WellnessEntry.date.desc()).limit(30).all()

    if not entries:
        return {
            "message": "No wellness data tracked yet",
            "stats": {}
        }

    # Calculate averages
    total_entries = len(entries)
    avg_energy = sum(e.energy_level for e in entries) / total_entries
    avg_sleep = sum(e.sleep_hours for e in entries) / total_entries
    avg_water = sum(e.water_intake for e in entries) / total_entries
    avg_exercise = sum(e.exercise_minutes for e in entries) / total_entries
    avg_stress = sum(e.stress_level for e in entries) / total_entries

    # Mood distribution
    mood_counts = {}
    for entry in entries:
        mood_counts[entry.mood] = mood_counts.get(entry.mood, 0) + 1

    # Most common mood
    most_common_mood = max(mood_counts, key=mood_counts.get) if mood_counts else "N/A"

    # Sleep quality distribution
    sleep_quality_counts = {}
    for entry in entries:
        sleep_quality_counts[entry.sleep_quality] = sleep_quality_counts.get(entry.sleep_quality, 0) + 1

    # Generate insights
    insights = []

    if avg_sleep < 7:
        insights.append("💤 Try to get more sleep - aim for 7-9 hours per night")
    elif avg_sleep >= 8:
        insights.append("✨ Great sleep habits! Keep it up!")

    if avg_water < 8:
        insights.append("💧 Increase water intake - aim for 8+ glasses daily")
    else:
        insights.append("💧 Excellent hydration! You're meeting your water goals!")

    if avg_exercise < 30:
        insights.append("🏃 Try to exercise for at least 30 minutes daily")
    else:
        insights.append("🏃 Fantastic! You're staying active!")

    if avg_stress > 7:
        insights.append("🧘 High stress levels detected - consider meditation or relaxation techniques")
    elif avg_stress < 4:
        insights.append("🧘 Great stress management!")

    if avg_energy < 5:
        insights.append("⚡ Low energy levels - ensure adequate sleep and nutrition")
    else:
        insights.append("⚡ Good energy levels!")

    return {
        "total_entries": total_entries,
        "averages": {
            "energy_level": round(avg_energy, 1),
            "sleep_hours": round(avg_sleep, 1),
            "water_intake": round(avg_water, 1),
            "exercise_minutes": round(avg_exercise, 1),
            "stress_level": round(avg_stress, 1)
        },
        "mood_distribution": mood_counts,
        "most_common_mood": most_common_mood,
        "sleep_quality_distribution": sleep_quality_counts,
        "insights": insights,
        "tracking_streak": total_entries
    }

@router.get("/wellness/entry/{date}")
async def get_wellness_entry(
    date: str,
    db: Session = Depends(get_db),
    user_email: str = Query("test@example.com")
):
    """Get wellness entry for specific date"""
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    entry = db.query(WellnessEntry).filter(
        WellnessEntry.user_id == user.id,
        WellnessEntry.date == date
    ).first()

    if not entry:
        return {"entry": None}

    return {
        "entry": {
            "id": entry.id,
            "date": entry.date,
            "mood": entry.mood,
            "energy_level": entry.energy_level,
            "sleep_hours": entry.sleep_hours,
            "sleep_quality": entry.sleep_quality,
            "water_intake": entry.water_intake,
            "exercise_minutes": entry.exercise_minutes,
            "stress_level": entry.stress_level,
            "notes": entry.notes
        }
    }

@router.delete("/wellness/delete/{entry_id}")
async def delete_wellness_entry(
    entry_id: int,
    db: Session = Depends(get_db)
):
    entry = db.query(WellnessEntry).filter(
        WellnessEntry.id == entry_id
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Wellness entry not found")
    db.delete(entry)
    db.commit()
    return {"success": True, "message": "Wellness entry deleted"}

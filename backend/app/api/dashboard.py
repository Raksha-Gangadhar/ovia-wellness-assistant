from fastapi import APIRouter

router = APIRouter()

# Temporary storage (will be replaced with database)
user_tracking_data = {}

@router.get("/dashboard")
async def get_dashboard():
    # For now, return empty data for new users
    # Later, fetch from database based on authenticated user
    
    user_email = "test@example.com"  # Replace with actual auth
    
    if user_email not in user_tracking_data:
        return {
            "has_tracked_data": False,
            "current_phase": None,
            "phase_description": None,
            "stats": {
                "avg_cycle_length": 0,
                "cycles_tracked": 0,
                "predictions_made": 0,
                "wellness_score": 0
            }
        }
    
    # Return actual user data
    data = user_tracking_data[user_email]
    return {
        "has_tracked_data": True,
        "current_phase": data.get("current_phase", "Follicular Phase"),
        "phase_description": data.get("phase_description", ""),
        "stats": {
            "avg_cycle_length": data.get("avg_cycle_length", 28),
            "cycles_tracked": data.get("cycles_tracked", 0),
            "predictions_made": data.get("predictions_made", 0),
            "wellness_score": data.get("wellness_score", 0)
        }
    }

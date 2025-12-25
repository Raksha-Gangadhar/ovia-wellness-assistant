from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import date

# Import routers
from app.api.period_tracker import router as period_router
from app.api.wellness_tracker import router as wellness_router
from app.api.auth import router as auth_router
from app.api.dashboard import router as dashboard_router
from app.api.ai_chatbot import router as chatbot_router  # ADD THIS
from app.api.pcos_predict import router as pcos_router
from app.api.thyroid_predict import router as thyroid_router

app = FastAPI(
    title="Ovia AI – Wellness Tracker",
    description="Wellness assistant for cycle-awareness, early risk flags, and personalized advice",
    version="1.0.0",
)

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Ovia backend is running successfully.",
        "today": str(date.today()),
        "status": "OK"
    }

# Register routers
app.include_router(period_router, prefix="/api", tags=["Period Tracker"])
app.include_router(wellness_router, prefix="/api", tags=["Wellness Tracker"])
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(dashboard_router, prefix="/api", tags=["Dashboard"])
app.include_router(chatbot_router, prefix="/api", tags=["AI Chatbot"])  # ADD THIS
app.include_router(pcos_router, prefix="/api", tags=["PCOS Predictor"])
app.include_router(thyroid_router, prefix="/api", tags=["Thyroid Analysis"])
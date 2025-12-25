from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import joblib
import numpy as np
import os

router = APIRouter()

# Load models
MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models')

try:
    pcos_model = joblib.load(os.path.join(MODEL_DIR, 'pcos_model.pkl'))
    pcos_scaler = joblib.load(os.path.join(MODEL_DIR, 'pcos_scaler.pkl'))
    print("✅ PCOS model loaded!")
except Exception as e:
    print(f"⚠️ Could not load PCOS model: {e}")
    pcos_model = None
    pcos_scaler = None

class PCOSInput(BaseModel):
    age: float
    fh: float  # Follicle count
    lh: float  # Luteinizing Hormone
    fsh: float  # Follicle Stimulating Hormone
    amh: float  # Anti-Müllerian Hormone
    bmi: float
    testosterone: float  # TT ng/dL

@router.post("/pcos/predict")
async def predict_pcos(data: PCOSInput):
    """Predict PCOS risk using hormone levels"""
    
    try:
        if not pcos_model or not pcos_scaler:
            raise HTTPException(status_code=500, detail="Model not loaded")
        
        # Create DataFrame with proper column names (same as training)
        import pandas as pd
        
        features_dict = {
            'Age': [data.age],
            'FH': [data.fh],
            'LH': [data.lh],
            'FSH': [data.fsh],
            'AMH': [data.amh],
            'BMI': [data.bmi],
            'TT ng/dL': [data.testosterone]
        }
        
        features_df = pd.DataFrame(features_dict)
        
        # Scale and predict
        features_scaled = pcos_scaler.transform(features_df)
        prediction = pcos_model.predict(features_scaled)[0]
        probability = pcos_model.predict_proba(features_scaled)[0]
        risk_score = float(probability[1]) * 100
        
        # LH/FSH ratio (important PCOS indicator)
        lh_fsh_ratio = round(data.lh / data.fsh, 2) if data.fsh > 0 else 0
        
        # Risk level
        if risk_score < 30:
            risk_level = "Low Risk"
            recommendation = "Your hormone levels suggest low PCOS risk. Continue regular check-ups! 🌟"
            color = "#10b981"
        elif risk_score < 70:
            risk_level = "Moderate Risk"
            recommendation = "Some indicators present. Consult your healthcare provider for detailed evaluation. 💛"
            color = "#f59e0b"
        else:
            risk_level = "High Risk"
            recommendation = "Multiple indicators detected. Please consult a gynecologist for proper diagnosis. ❤️"
            color = "#ef4444"
        
        return {
            "has_pcos": bool(prediction),
            "risk_score": round(risk_score, 1),
            "risk_level": risk_level,
            "recommendation": recommendation,
            "color": color,
            "hormone_analysis": {
                "lh": data.lh,
                "fsh": data.fsh,
                "lh_fsh_ratio": lh_fsh_ratio,
                "lh_fsh_status": "Elevated (>2)" if lh_fsh_ratio > 2 else "Normal",
                "amh": data.amh,
                "amh_status": "High" if data.amh > 4.0 else "Normal",
                "testosterone": data.testosterone,
                "testosterone_status": "High" if data.testosterone > 50 else "Normal",
                "bmi": data.bmi,
                "bmi_status": "Overweight" if data.bmi > 25 else "Normal"
            },
            "key_indicators": {
                "high_lh_fsh_ratio": lh_fsh_ratio > 2,
                "high_amh": data.amh > 4.0,
                "high_testosterone": data.testosterone > 50,
                "high_bmi": data.bmi > 25
            }
        }
        
    except Exception as e:
        print(f"PCOS Prediction Error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@router.get("/pcos/info")
async def get_pcos_info():
    return {
        "title": "PCOS Risk Assessment",
        "description": "AI-powered prediction using hormone levels and medical parameters (93% accuracy)",
        "required_parameters": [
            {"name": "Age", "unit": "years", "normal_range": "18-45"},
            {"name": "LH", "unit": "mIU/mL", "normal_range": "1.9-12.5"},
            {"name": "FSH", "unit": "mIU/mL", "normal_range": "4.7-21.5"},
            {"name": "AMH", "unit": "ng/mL", "normal_range": "1.0-4.0"},
            {"name": "Testosterone", "unit": "ng/dL", "normal_range": "15-70"},
            {"name": "BMI", "unit": "kg/m²", "normal_range": "18.5-24.9"}
        ],
        "key_indicator": "LH/FSH ratio > 2 is a strong PCOS indicator",
        "note": "This tool uses medical parameters. Always consult healthcare professionals."
    }

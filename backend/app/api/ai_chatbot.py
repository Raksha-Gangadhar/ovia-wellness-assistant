from fastapi import APIRouter
from pydantic import BaseModel
import requests

router = APIRouter()

GROQ_API_KEY = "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"  # Replace with your actual key

class ChatMessage(BaseModel):
    message: str

@router.post("/chatbot")
async def chat_with_ai(chat: ChatMessage):
    try:
        url = "https://api.groq.com/openai/v1/chat/completions"
        
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        
        # Use CURRENT working model
        payload = {
            "model": "llama-3.3-70b-versatile",  # THIS IS THE NEW MODEL!
            "messages": [
                {
                    "role": "system", 
                    "content": "You are Ovia AI Assistant, a friendly women's health companion. Answer questions about menstrual health, PCOS, thyroid, pregnancy, and wellness with empathy. Keep responses 2-3 sentences. Use emojis."
                },
                {
                    "role": "user", 
                    "content": chat.message
                }
            ],
            "temperature": 0.7,
            "max_tokens": 250
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            ai_message = result["choices"][0]["message"]["content"]
            
            return {
                "response": ai_message,
                "success": True
            }
        else:
            print(f"Error: {response.text}")
            return {
                "response": "I'm here to help with health questions! Ask me anything! 💜",
                "success": False
            }
            
    except Exception as e:
        print(f"Exception: {str(e)}")
        return {
            "response": "Ask me about periods, PCOS, thyroid, or wellness! 🌸",
            "success": False
        }

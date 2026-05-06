import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

from routes.auth import router as auth_router
from routes.learning import router as learning_router
from routes.document import router as document_router
from routes.demo import router as demo_router
from routes.chatbot import router as chatbot_router
from lib.db import init_db

# Initialize Database
init_db()

app = FastAPI(title="Agentic AI Learning Platform API")

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth_router, prefix="/api/auth", tags=["auth"])
app.include_router(learning_router, prefix="/api/learning", tags=["learning"])
app.include_router(document_router, prefix="/api", tags=["document"])
app.include_router(demo_router, prefix="/api/demo", tags=["demo"])
app.include_router(chatbot_router, prefix="/api", tags=["chatbot"])

@app.get("/api/intro")
async def get_intro():
    return {
        "content": "Master any skill with the world's most advanced AI Tutoring Agent. We don't just provide content; we build your mastery path through agentic discovery, practical assignments, and personalized analysis."
    }

@app.get("/api/ping")
async def ping():
    return {"message": "AI Engine Online"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

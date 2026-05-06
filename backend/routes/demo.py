import os
import json
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, EmailStr
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from dotenv import load_dotenv
from groq import Groq

load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))

router = APIRouter()

# Initialize Groq for AI Demo Generation
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
client = None
if GROQ_API_KEY:
    client = Groq(api_key=GROQ_API_KEY)

# SMTP Configuration
conf = ConnectionConfig(
    MAIL_USERNAME = os.getenv("SMTP_EMAIL", ""),
    MAIL_PASSWORD = os.getenv("SMTP_PASSWORD", ""),
    MAIL_FROM = os.getenv("EMAIL_FROM", os.getenv("SMTP_EMAIL", "")),
    MAIL_PORT = int(os.getenv("SMTP_PORT", 587)),
    MAIL_SERVER = os.getenv("SMTP_HOST", ""),
    MAIL_FROM_NAME = os.getenv("EMAIL_FROM_NAME", "AgenticLearn AI"),
    MAIL_STARTTLS = True,
    MAIL_SSL_TLS = False,
    USE_CREDENTIALS = True,
    VALIDATE_CERTS = True
)

class DemoRequest(BaseModel):
    name: str
    email: EmailStr

@router.post("/request")
async def request_demo(req: DemoRequest, background_tasks: BackgroundTasks):
    print(f"DEBUG: MAIL_USERNAME={conf.MAIL_USERNAME}")
    print(f"DEBUG: MAIL_SERVER={conf.MAIL_SERVER}")
    print(f"DEBUG: MAIL_PORT={conf.MAIL_PORT}")
    
    if not conf.MAIL_USERNAME or not conf.MAIL_SERVER:
        print(f"SMTP Error: Missing config. USERNAME: {conf.MAIL_USERNAME}, SERVER: {conf.MAIL_SERVER}")
        raise HTTPException(status_code=500, detail="SMTP not configured in .env")

    print(f"Attempting to send demo email to: {req.email} using {conf.MAIL_USERNAME}")

    # Generate AI-based personalized demo intro
    pitch = "Experience the future of personalized learning with our AI-driven platform. We're excited to show you the power of Agentic Learning."
    if client:
        try:
            prompt = f"""
            Act as an elite AI Learning Consultant. Write a one-sentence, high-impact, exciting pitch for an 'AI-Powered Agentic Learning Platform' for a prospective user named {req.name}.
            Make it sound futuristic, personalized, and professional.
            """
            resp = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
            )
            pitch = resp.choices[0].message.content.strip()
            print(f"AI GENERATED PITCH for {req.name}: {pitch}")
        except Exception as ai_err:
            print(f"AI Generation failed, using default pitch: {ai_err}")

    message = MessageSchema(
        subject="🚀 Your AI Agentic Demo Access",
        recipients=[req.email],
        body=f"""
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 40px; border: 1px solid #f0f0f0; border-radius: 30px; background-color: #ffffff; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
            <div style="text-align: center; margin-bottom: 30px;">
                <div style="display: inline-block; width: 60px; height: 60px; background: #7c3aed; border-radius: 18px; line-height: 60px; color: white; font-size: 30px; font-weight: bold;">A</div>
                <h1 style="color: #1e1b4b; margin-top: 20px; font-weight: 900; letter-spacing: -1px;">AgenticLearn AI</h1>
            </div>
            
            <h2 style="color: #7c3aed; font-size: 24px; font-weight: 800;">Hello {req.name}!</h2>
            
            <p style="font-size: 18px; color: #374151; line-height: 1.6; font-weight: 500; font-style: italic; border-left: 4px solid #7c3aed; padding-left: 20px; margin: 30px 0;">
                "{pitch}"
            </p>
            
            <p style="color: #6b7280; font-size: 16px; line-height: 1.6;">
                Our platform uses autonomous AI agents to curate, teach, and assess your learning journey in real-time. You're one step away from experiencing the future of education.
            </p>
            
            <div style="margin: 40px 0; padding: 30px; background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%); border-radius: 24px; text-align: center;">
                <p style="font-weight: 800; color: #4338ca; margin-bottom: 20px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Ready to Explore?</p>
                <a href="https://agentic-learn.vercel.app/demo" style="background: #7c3aed; color: white; padding: 16px 35px; border-radius: 15px; text-decoration: none; font-weight: 900; display: inline-block; box-shadow: 0 10px 20px rgba(124,58,237,0.3); transition: all 0.3s ease;">Launch Interactive Demo</a>
            </div>
            
            <hr style="border: 0; border-top: 1px solid #f3f4f6; margin: 40px 0;">
            <p style="font-size: 12px; color: #9ca3af; text-align: center; font-weight: 600;">
                Personalized for {req.email} • Sent via Agentic AI Engine
            </p>
        </div>
        """,
        subtype=MessageType.html
    )

    fm = FastMail(conf)
    try:
        await fm.send_message(message)
        print(f"SUCCESS: Demo email sent to {req.email}")
        return {"success": True, "message": "Demo request processed successfully!"}
    except Exception as e:
        print(f"CRITICAL SMTP ERROR: {e}")
        error_detail = str(e)
        if "535" in error_detail:
            error_detail = "SMTP Authentication Failed. ACTION REQUIRED: Please generate a 'Google App Password' for your Gmail account and update SMTP_PASSWORD in your .env file."
        raise HTTPException(status_code=500, detail=f"SMTP Error: {error_detail}")

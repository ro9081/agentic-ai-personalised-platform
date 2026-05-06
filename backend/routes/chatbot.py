from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from lib.db import get_db
from lib.chatbot_service import get_chatbot_response

router = APIRouter()

from lib.models import User, ChatSession, ChatMessage

from typing import Optional

class ChatRequest(BaseModel):
    email: str
    message: str
    session_id: Optional[int] = None

@router.get("/chat/sessions")
async def get_sessions(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return []
    sessions = db.query(ChatSession).filter(ChatSession.user_id == user.id).order_by(ChatSession.created_at.desc()).all()
    return sessions

@router.get("/chat/messages/{session_id}")
async def get_messages(session_id: int, db: Session = Depends(get_db)):
    messages = db.query(ChatMessage).filter(ChatMessage.session_id == session_id).order_by(ChatMessage.created_at.asc()).all()
    return messages

@router.post("/chat")
async def chat(req: ChatRequest, db: Session = Depends(get_db)):
    print(f"Received chat request: {req}")
    try:
        user = db.query(User).filter(User.email == req.email).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Handle Session
        session_id = req.session_id
        if not session_id:
            new_session = ChatSession(user_id=user.id, title=req.message[:30] + "...")
            db.add(new_session)
            db.commit()
            db.refresh(new_session)
            session_id = new_session.id
        
        # Save User Message
        user_msg = ChatMessage(session_id=session_id, role="user", content=req.message)
        db.add(user_msg)
        
        # Get Bot Response
        response_text = await get_chatbot_response(db, req.email, req.message)
        
        # Save Bot Message
        bot_msg = ChatMessage(session_id=session_id, role="bot", content=response_text)
        db.add(bot_msg)
        
        db.commit()
        
        return {
            "response": response_text,
            "session_id": session_id
        }
    except Exception as e:
        print(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/chat/messages/{message_id}")
async def edit_message(message_id: int, content: str, db: Session = Depends(get_db)):
    msg = db.query(ChatMessage).filter(ChatMessage.id == message_id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    msg.content = content
    db.commit()
    return {"success": True}

@router.delete("/chat/sessions/{session_id}")
async def delete_session(session_id: int, db: Session = Depends(get_db)):
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
    return {"success": True}

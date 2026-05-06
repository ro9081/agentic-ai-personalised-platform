import os
import json
import httpx
from sqlalchemy.orm import Session
from .models import User, QuizAttempt, Video, Assignment

from .vector import query_context

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

async def get_chatbot_response(db: Session, user_email: str, query: str):
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        return "Please log in to use the chatbot features."

    query_lower = query.lower().strip()

    # Handle simple greetings directly
    greetings = ["hi", "hello", "hey", "hii", "hey there", "yo"]
    if query_lower in greetings:
        return "Hey! I am your personal AI tutor. How can I assist you today?"

    # Fetch user history for context
    quiz = db.query(QuizAttempt).filter(QuizAttempt.user_id == user.id).order_by(QuizAttempt.created_at.desc()).first()
    assignment = db.query(Assignment).filter(Assignment.user_id == user.id).order_by(Assignment.created_at.desc()).first()
    
    # RAG Context
    rag_context = await query_context(query)
    
    history_context = f"\nUser History:\n"
    if quiz:
        history_context += f"- Latest Quiz: {quiz.topic}, Score: {quiz.score}/{quiz.total}\n"
        history_context += f"- Quiz Answers (JSON): {quiz.answers_json}\n"
    if assignment:
        history_context += f"- Latest Assignment: {assignment.topic}, Type: {assignment.type}, Content: {assignment.content[:200]}...\n"

    # Default: General AI Response with Goal context
    if GROQ_API_KEY:
        system_instruction = (
            f"You are a Personal AI Tutor. The user's current learning goal is: {user.goal}. "
            f"\nRelevant Knowledge Context (RAG):\n{rag_context if rag_context else 'No specific document context found.'}\n"
            f"{history_context}"
            "CRITICAL: You MUST use the 'Relevant Knowledge Context' and 'User History' above to answer questions. "
            "If the user asks 'what is my score' or 'which questions I got wrong', look at the Quiz Answers JSON. "
            "If the user asks about course topics, use the Knowledge Context."
            "Your answers MUST be very short and concise."
        )
        
        try:
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": "llama-3.1-8b-instant",
                "messages": [
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": f"User Query: {query}"}
                ]
            }
            
            async with httpx.AsyncClient() as client:
                resp = await client.post(url, headers=headers, json=payload, timeout=20.0)
                resp.raise_for_status()
                return resp.json()["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"Chatbot API error: {e}")
            return "I'm having trouble connecting to my AI core right now. Please try again in a moment."

    return "I'm here to help you master your skills! Ask me about your scores, wrong answers, or for general guidance."

import os
import httpx
from pinecone import Pinecone

# Load environment variables
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Initialize Pinecone
pc = Pinecone(api_key=PINECONE_API_KEY) if PINECONE_API_KEY else None

async def upsert_text(id_str, text):
    if not pc or not GEMINI_API_KEY:
        return
    
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key={GEMINI_API_KEY}"
        payload = {
            "model": "models/gemini-embedding-001",
            "content": {"parts": [{"text": text}]},
            "taskType": "RETRIEVAL_DOCUMENT"
        }
        
        async with httpx.AsyncClient() as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            embedding = data["embedding"]["values"]
        
        index = pc.Index("agentic-learn")
        index.upsert(vectors=[{"id": id_str, "values": embedding, "metadata": {"text": text}}])
        print(f"Upserted {id_str} to Pinecone")
    except Exception as e:
        print(f"Pinecone upsert failed: {e}")

async def query_context(query):
    if not pc or not GEMINI_API_KEY:
        return ""
    
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key={GEMINI_API_KEY}"
        payload = {
            "model": "models/gemini-embedding-001",
            "content": {"parts": [{"text": query}]},
            "taskType": "RETRIEVAL_QUERY"
        }
        
        async with httpx.AsyncClient() as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            embedding = data["embedding"]["values"]
        
        index = pc.Index("agentic-learn")
        query_response = index.query(vector=embedding, top_k=3, include_metadata=True)
        
        return "\n---\n".join([m["metadata"]["text"] for m in query_response["matches"] if "metadata" in m])
    except Exception as e:
        print(f"Pinecone query failed: {e}")
        return ""

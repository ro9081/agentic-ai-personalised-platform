import os
from fastapi import APIRouter
from pptx import Presentation
from lib.vector import upsert_text

router = APIRouter()

PPTX_PATH = os.path.join(os.path.dirname(__file__), "../document/agentic ai.pptx")

@router.post("/index-documents")
async def index_documents():
    if not os.path.exists(PPTX_PATH):
        return {"success": False, "error": f"PPTX not found at {PPTX_PATH}"}
    
    try:
        prs = Presentation(PPTX_PATH)
        text_chunks = []
        for i, slide in enumerate(prs.slides):
            slide_text = []
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    slide_text.append(shape.text)
            
            content = " ".join(slide_text).strip()
            if content:
                chunk_id = f"pptx-slide-{i}"
                await upsert_text(chunk_id, content)
                text_chunks.append(chunk_id)
        
        return {"success": True, "indexed_chunks": len(text_chunks)}
    except Exception as e:
        print(f"Indexing failed: {e}")
        return {"success": False, "error": str(e)}

@router.get("/intro")
async def get_intro():
    # Return a basic intro or metadata about the indexed docs
    return {"message": "Agentic Learning Document System Online"}

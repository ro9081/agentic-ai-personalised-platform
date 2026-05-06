import os
import time
from pinecone import Pinecone, ServerlessSpec
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
INDEX_NAME = "agentic-learn"

if not PINECONE_API_KEY:
    print("PINECONE_API_KEY not found in .env")
    exit(1)

pc = Pinecone(api_key=PINECONE_API_KEY)

try:
    # Check if index exists
    if INDEX_NAME not in [idx.name for idx in pc.list_indexes()]:
        print(f"Creating index '{INDEX_NAME}'...")
        pc.create_index(
            name=INDEX_NAME,
            dimension=768, # For Gemini embeddings
            metric="cosine",
            spec=ServerlessSpec(
                cloud="aws",
                region="us-east-1"
            )
        )
        print(f"Index '{INDEX_NAME}' created successfully.")
        # Wait for index to be ready
        while not pc.describe_index(INDEX_NAME).status['ready']:
            time.sleep(1)
        print(f"Index '{INDEX_NAME}' is ready.")
    else:
        print(f"Index '{INDEX_NAME}' already exists.")
except Exception as e:
    print(f"Failed to setup Pinecone: {e}")

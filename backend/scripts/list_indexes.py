import os
import sys
from pinecone import Pinecone
from dotenv import load_dotenv

sys.stdout.reconfigure(encoding='utf-8')
load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")

pc = Pinecone(api_key=PINECONE_API_KEY)
idx = pc.Index("monkbot")
res = idx.query(vector=[0.0]*3072, top_k=5, include_metadata=True)
print("Sample data from 'monkbot':")
for match in res.matches:
    text = match.metadata.get('text', 'No text')
    print(f"- {text.encode('ascii', 'ignore').decode('ascii')[:100]}")

import httpx
import asyncio

async def run():
    try:
        async with httpx.AsyncClient() as client:
            print("Calling http://127.0.0.1:8000/api/index-documents ...")
            resp = await client.post('http://127.0.0.1:8000/api/index-documents', timeout=120.0)
            print(f"Status Code: {resp.status_code}")
            print(f"Response: {resp.text}")
    except Exception as e:
        print(f"Failed to call indexing endpoint: {type(e).__name__}: {e}")

if __name__ == "__main__":
    asyncio.run(run())

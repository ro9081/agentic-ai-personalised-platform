import os
from dotenv import load_dotenv

env_path = "../.env"
if os.path.exists(env_path):
    print(f"File {env_path} exists.")
    with open(env_path, 'r') as f:
        content = f.read()
        print(f"Content length: {len(content)}")
        print(f"First 100 chars: {repr(content[:100])}")
    
    load_dotenv(env_path, override=True)
    print(f"SMTP_EMAIL: {os.getenv('SMTP_EMAIL')}")
else:
    print(f"File {env_path} does NOT exist.")

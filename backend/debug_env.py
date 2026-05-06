import os
from dotenv import load_dotenv

# Try different paths
paths = [
    ".env",
    "../.env",
    os.path.join(os.path.dirname(__file__), ".env"),
    os.path.join(os.path.dirname(__file__), "../.env"),
]

print("Searching for SMTP_EMAIL...")
for p in paths:
    load_dotenv(p, override=True)
    val = os.getenv("SMTP_EMAIL")
    print(f"Path: {p} -> SMTP_EMAIL: {val}")

if not os.getenv("SMTP_EMAIL"):
    print("\nListing current directory files:")
    print(os.listdir("."))
    print("\nListing parent directory files:")
    print(os.listdir(".."))

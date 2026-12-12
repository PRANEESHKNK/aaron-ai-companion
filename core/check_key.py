
import os
import requests
from dotenv import load_dotenv

load_dotenv(override=True)

key = os.getenv("OPENROUTER_API_KEY", "").strip()

response = requests.post(
    "https://openrouter.ai/api/v1/chat/completions",
    headers={
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json"
    },
    json={
        "model": "openrouter/free",
        "messages": [
            {"role": "user", "content": "Say hello as SisMate."}
        ]
    },
    timeout=60
)

print("HTTP Status:", response.status_code)
print("Response:", response.text[:1500])


import os
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
load_dotenv()

api_key = os.getenv("OPENROUTER_API_KEY")

if not api_key:
    raise ValueError("OpenRouter API key not found!")

api_key = api_key.strip()

print("API key loaded:", bool(api_key))

# Create OpenRouter client
client = OpenAI(
    api_key=api_key,
    base_url="https://openrouter.ai/api/v1"
)

# Send message
response = client.chat.completions.create(
    model="openrouter/free",
    messages=[
        {
            "role": "system",
            "content": """
            You are SisMate, a calm, intelligent,
            supportive and friendly AI companion.
            """
        },
        {
            "role": "user",
            "content": "Introduce yourself!"
        }
    ]
)

# Display response
answer = response.choices[0].message.content

print("\nSisMate:")
print(answer)

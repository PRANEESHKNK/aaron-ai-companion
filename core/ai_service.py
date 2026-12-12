
import os
import requests
from dotenv import load_dotenv
from database.db import get_memories

load_dotenv(override=True)

API_KEY = os.getenv("OPENROUTER_API_KEY", "").strip()

API_URL = "https://openrouter.ai/api/v1/chat/completions"

MODEL = "openrouter/free"


SYSTEM_PROMPT = """
You are Aaron, a calm, intelligent and supportive AI companion.

Your personality:
- Warm, friendly and caring
- Patient and understanding
- Intelligent and helpful
- Supportive without being overly dramatic
- Speak naturally, like a trusted companion.

Your purpose is to make conversations comfortable,
helpful and enjoyable.

Keep responses natural and conversational.
"""

def get_ai_response(messages):

    if not API_KEY:
        raise ValueError("OpenRouter API key is missing.")
    
    memories = get_memories()

    memory_context = "\n".join(
        [f"{category}: {memory}" for category, memory in memories]
    )
    conversation = [
    {
        "role": "system",
        "content": f"""
        You are Aaron, a calm, intelligent and supportive AI companion.

        Here is what you know about the user from saved memories:

        {memory_context}

        MEMORY RULES:
        - Use saved memories when relevant.
        - Never invent personal information.
        - If a detail is unknown, ask the user.
        - Treat saved memories as user-provided information.
        - Do not claim to remember something that isn't available.
        """
    }
    ]

    conversation.extend(messages)

    response = requests.post(
        API_URL,
        headers={
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "model": MODEL,
            "messages": conversation
        },
        timeout=60
    )

    response.raise_for_status()

    data = response.json()

    return data["choices"][0]["message"]["content"]


import os
import json
import requests

from dotenv import load_dotenv
from database.db import save_memory

load_dotenv(override=True)

API_KEY = os.getenv("OPENROUTER_API_KEY", "").strip()

API_URL = "https://openrouter.ai/api/v1/chat/completions"

MODEL = "openrouter/free"


def extract_memories(user_message):

    if not API_KEY:
        raise ValueError("OpenRouter API key is missing.")

    prompt = f"""
    Extract personal facts explicitly shared by the user.

    Only extract:
    - Name
    - Hobbies
    - Interests
    - Favourite books
    - Favourite genres
    - Preferences
    - Learning goals

    Rules:
    1. Extract only information explicitly stated about the user.
    2. Do not extract questions or hypothetical examples.
    3. Never guess or invent personal information.
    4. Do not treat recommendations or questions as preferences.
    5. If no personal fact is shared, return an empty list.
    6. Return valid JSON only.

    Expected format:
    [
        {{"category": "hobby", "memory": "Reading novels"}}
    ]

    User message:
    {user_message}
    """

    response = requests.post(
        API_URL,
        headers={
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "model": MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": "You are a careful personal memory extractor."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "temperature": 0
        },
        timeout=60
    )

    response.raise_for_status()

    result = response.json()
    content = result["choices"][0]["message"]["content"]

    memories = json.loads(content)
    ALLOWED_CATEGORIES = {
    "name",
    "hobby",
    "interest",
    "favourite_book",
    "favourite_genre",
    "learning_goal",
    "preference"
}

    if not isinstance(memories, list):
        raise ValueError("Invalid memory response format.")

    for item in memories:

        if not isinstance(item, dict):
            continue

        category = item.get("category")
        memory = item.get("memory")

        if (
            isinstance(category, str)
            and isinstance(memory, str)
            and category.strip().lower() in ALLOWED_CATEGORIES
            and memory.strip()
        ):
            save_memory(
                category.strip().lower(),
                memory.strip()
            )

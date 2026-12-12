import os
import json
import requests

from datetime import datetime
from zoneinfo import ZoneInfo
from dotenv import load_dotenv


load_dotenv(override=True)

API_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL = "openrouter/free"

INDIA_TZ = ZoneInfo("Asia/Kolkata")


SYSTEM_PROMPT = """
You are Aaron's AI Task Planning Assistant.

Your job is to understand a user's natural-language task request
and propose a structured task.

RULES:

1. Extract a concise task title.
2. Create a useful task description.
3. Identify the requested date.
4. Suggest a suitable time based on the user's description.
5. Estimate the duration in minutes.
6. Assign priority: Low, Medium, or High.
7. Never invent a deadline explicitly claimed by the user.
8. If date or time is unclear, return null.
9. If the user says morning, suggest a reasonable morning time.
10. Return ONLY valid JSON. No Markdown or explanations.

OUTPUT FORMAT:

{
    "title": "Task title",
    "description": "Task description",
    "date": "YYYY-MM-DD or null",
    "time": "HH:MM or null",
    "duration_minutes": 60,
    "priority": "Medium",
    "reasoning": "Brief explanation of the proposed schedule"
}

The duration must be a positive integer.
Priority must be Low, Medium, or High.
"""


def suggest_task(user_request: str) -> dict:

    if not user_request or not user_request.strip():
        raise ValueError("Task request cannot be empty.")

    api_key = os.getenv("OPENROUTER_API_KEY", "").strip()

    if not api_key:
        raise ValueError("OpenRouter API key is missing.")

    current_time = datetime.now(INDIA_TZ)

    context = f"""
Current date: {current_time.strftime("%Y-%m-%d")}
Current time: {current_time.strftime("%H:%M")}
Timezone: Asia/Kolkata

User request:
{user_request}
"""

    response = requests.post(
        API_URL,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        },
        json={
            "model": MODEL,
            "temperature": 0.2,
            "max_tokens": 500,
            "messages": [
                {
                    "role": "system",
                    "content": SYSTEM_PROMPT
                },
                {
                    "role": "user",
                    "content": context
                }
            ]
        },
        timeout=60
    )

    response.raise_for_status()

    data = response.json()

    choices = data.get("choices", [])

    if not choices:
        raise ValueError("AI provider returned an empty response.")

    content = choices[0].get("message", {}).get("content", "")

    if not content:
        raise ValueError("AI returned an empty task suggestion.")

    # Handle accidental Markdown formatting.
    content = content.strip()

    if content.startswith("```"):
        content = content.replace("```json", "", 1)
        content = content.replace("```", "").strip()

    try:
        task = json.loads(content)
    except json.JSONDecodeError:
        raise ValueError("AI returned an invalid task suggestion.")

    # Validate required fields.
    required_fields = [
        "title",
        "description",
        "date",
        "time",
        "duration_minutes",
        "priority",
        "reasoning"
    ]

    for field in required_fields:
        if field not in task:
            raise ValueError(f"AI response is missing: {field}")

    if not isinstance(task["title"], str) or not task["title"].strip():
        raise ValueError("Invalid task title.")

    if not isinstance(task["description"], str):
        raise ValueError("Invalid task description.")

    if task["priority"] not in ["Low", "Medium", "High"]:
        raise ValueError("Invalid task priority.")

    if (
        not isinstance(task["duration_minutes"], int)
        or isinstance(task["duration_minutes"], bool)
        or task["duration_minutes"] <= 0
    ):
        raise ValueError("Invalid task duration.")

    if task["date"] is not None:
        try:
            datetime.strptime(task["date"], "%Y-%m-%d")
        except (ValueError, TypeError):
            raise ValueError("AI returned an invalid date.")

    if task["time"] is not None:
        try:
            datetime.strptime(task["time"], "%H:%M")
        except (ValueError, TypeError):
            raise ValueError("AI returned an invalid time.")

    return task
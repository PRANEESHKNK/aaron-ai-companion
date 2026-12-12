
import os
from datetime import datetime
from zoneinfo import ZoneInfo
from dotenv import load_dotenv

load_dotenv()
IST = ZoneInfo("Asia/Kolkata")

BIRTHDAY_START = datetime(2026, 12, 13, 0, 0, 0, tzinfo=IST)
BIRTHDAY_END = datetime(2026, 12, 14, 0, 0, 0, tzinfo=IST)


def preview_enabled():
    return (
        os.getenv("ENVIRONMENT") == "development"
        and os.getenv("BIRTHDAY_PREVIEW") == "true"
    )


def is_birthday_window():
    if preview_enabled():
        return True

    current_time = datetime.now(IST)

    return BIRTHDAY_START <= current_time < BIRTHDAY_END


def get_birthday_status():
    current_time = datetime.now(IST)

    if preview_enabled():
        return {
            "available": True,
            "message": "Development preview is active!"
        }

    if current_time < BIRTHDAY_START:
        return {
            "available": False,
            "message": "Something special is coming soon!"
        }

    if current_time >= BIRTHDAY_END:
        return {
            "available": False,
            "message": "This birthday experience has ended."
        }

    return {
        "available": True,
        "message": "Your birthday surprise is ready!"
    }

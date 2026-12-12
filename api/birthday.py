
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse

from api.auth import require_authentication
from services.birthday_service import (
    get_birthday_status,
    is_birthday_window
)

router = APIRouter(
    prefix="/birthday",
    tags=["Birthday"]
)

# Private photo storage
PROJECT_ROOT = Path(__file__).resolve().parent.parent
PHOTO_DIRECTORY = PROJECT_ROOT / "private_media" / "birthday"

# Only these approved files can be served
BIRTHDAY_PHOTOS = [
    "memory_01.webp",
    "memory_02.webp",
    "memory_03.webp",
    "memory_04.webp",
    "memory_05.webp",
    "memory_06.jpeg",
    "akshaya_favourite.jpeg",
]


def verify_birthday_access(request: Request):
    require_authentication(request)

    if not is_birthday_window():
        raise HTTPException(
            status_code=403,
            detail="Birthday photos are not available right now."
        )


@router.get("/status")
def birthday_status():
    return get_birthday_status()


@router.get("/experience")
def birthday_experience(request: Request):
    require_authentication(request)

    status = get_birthday_status()

    if not status["available"]:
        return status

    return {
        "available": True,
        "message": "Your birthday surprise is ready!"
    }


# Return the approved photo list
@router.get("/photos")
def get_birthday_photos(request: Request):
    verify_birthday_access(request)

    available_photos = []

    for filename in BIRTHDAY_PHOTOS:
        photo_path = PHOTO_DIRECTORY / filename

        if photo_path.is_file():
            available_photos.append({
                "filename": filename,
                "url": f"/birthday/photos/{filename}",
                "featured": filename == "akshaya_favourite.jpeg"
            })

    return {"photos": available_photos}


# Serve individual photos securely
@router.get("/photos/{photo_name}")
def get_birthday_photo(
    photo_name: str,
    request: Request
):
    verify_birthday_access(request)

    if photo_name not in BIRTHDAY_PHOTOS:
        raise HTTPException(
            status_code=404,
            detail="Photo not found."
        )

    photo_path = PHOTO_DIRECTORY / photo_name

    if not photo_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Photo file is missing."
        )

    return FileResponse(
        path=photo_path,
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff"
        }
    )

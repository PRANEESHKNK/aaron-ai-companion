
import os

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from pwdlib import PasswordHash

router = APIRouter(prefix="/auth", tags=["Authentication"])

password_hasher = PasswordHash.recommended()


class LoginRequest(BaseModel):
    password: str


def require_authentication(request: Request):
    if not request.session.get("akshaya_authenticated"):
        raise HTTPException(
            status_code=401,
            detail="Please log in to access this experience."
        )


@router.post("/login")
def login(data: LoginRequest, request: Request):
    stored_hash = os.getenv("BIRTHDAY_PASSWORD_HASH")

    if not stored_hash:
        raise HTTPException(
            status_code=500,
            detail="Login is not configured."
        )

    if not password_hasher.verify(data.password, stored_hash):
        raise HTTPException(
            status_code=401,
            detail="Incorrect password."
        )

    request.session.clear()
    request.session["akshaya_authenticated"] = True

    return {"message": "Login successful."}


@router.post("/logout")
def logout(request: Request):
    request.session.clear()

    return {"message": "Logged out successfully."}


@router.get("/me")
def current_user(request: Request):
    require_authentication(request)

    return {
        "authenticated": True,
        "user": "Akshaya"
    }

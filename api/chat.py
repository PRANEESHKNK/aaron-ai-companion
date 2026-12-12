from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from requests.exceptions import RequestException
from database.db import (
    create_tables,
    load_conversation,
    save_message,
    clear_conversation,
)
from api.auth import require_authentication

from core.ai_service import get_ai_response

from database.db import (
    create_tables,
    load_conversation,
    save_message
)


router = APIRouter(
    prefix="/chat",
    tags=["AI Chat"],
    dependencies=[Depends(require_authentication)]
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


@router.on_event("startup")
def initialize_chat():
    create_tables()


@router.get("/history")
def get_chat_history():
    try:
        return {
            "messages": load_conversation()
        }
    except Exception as error:
        print("CHAT ERROR:", repr(error))
        raise HTTPException(
            status_code=500,
            detail="Unable to process your message."
        )


@router.post("")
def send_chat_message(data: ChatRequest):

    user_message = data.message.strip()

    if not user_message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    try:
        # Load existing conversation.
        conversation = load_conversation()

        # Add the current user message.
        conversation.append({
            "role": "user",
            "content": user_message
        })

        # Generate Aaron's response.
        ai_reply = get_ai_response(conversation)

        if not ai_reply or not ai_reply.strip():
            raise ValueError("AI returned an empty response.")

        # Save both messages after successful AI generation.
        save_message("user", user_message)
        save_message("assistant", ai_reply)

        return {
            "reply": ai_reply
        }

    except RequestException:
        raise HTTPException(
            status_code=502,
            detail="Aaron's AI service is temporarily unavailable."
        )

    except ValueError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to process your message."
        )
@router.delete("/history")
def delete_chat_history():
    try:
        clear_conversation()
        return {"message": "Chat history cleared successfully."}
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to clear conversation history."
        )
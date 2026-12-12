
import os
from pydantic import BaseModel, Field
from typing import Literal
from requests.exceptions import RequestException

from core.academic_ai_service import answer_document_question
from services.document_retrieval import (
    retrieve_relevant_chunks,
    build_document_context
)
from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile
)

from api.auth import require_authentication
from services.pdf_service import extract_pdf_text, MAX_PDF_SIZE
from database.academic_repository import (
    create_academic_tables,
    save_document,
    get_document,
    get_all_documents,
    delete_document
)
class AskDocumentRequest(BaseModel):
    document_id: str
    question: str = Field(min_length=3, max_length=1000)
    mode: Literal["document", "general"] = "document"

router = APIRouter(
    prefix="/academics",
    tags=["Academics"],
    dependencies=[Depends(require_authentication)]
)


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    filename = os.path.basename(
        (file.filename or "").replace("\\", "/")
    )

    if not filename or not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    try:
        file_bytes = await file.read(MAX_PDF_SIZE + 1)

        if len(file_bytes) > MAX_PDF_SIZE:
            raise HTTPException(
                status_code=413,
                detail="PDF must be smaller than 15 MB."
            )

        extracted_data = extract_pdf_text(file_bytes)

        create_academic_tables()

        document_id = save_document(
            filename,
            extracted_data
        )

        return {
            "message": "PDF uploaded successfully.",
            "document_id": document_id,
            "filename": filename,
            "page_count": extracted_data["page_count"],
            "character_count": extracted_data["character_count"]
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()

@router.get("/documents")
def list_documents():
    create_academic_tables()
    return {
        "documents": get_all_documents()
    }


@router.get("/documents/{document_id}")
def retrieve_document(document_id: str):
    create_academic_tables()

    document = get_document(document_id)

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    return document


@router.delete("/documents/{document_id}")
def remove_document(document_id: str):
    create_academic_tables()

    deleted = delete_document(document_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    return {
        "message": "Document deleted successfully."
    }
@router.post("/ask")
def ask_document(data: AskDocumentRequest):
    create_academic_tables()

    document = get_document(data.document_id)

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    relevant_chunks = retrieve_relevant_chunks(
        data.question,
        document["pages"],
        top_k=5
    )

    if not relevant_chunks and data.mode == "document":
        return {
            "answer": (
                "I couldn't find relevant information "
                "for this question in the uploaded document."
            ),
            "sources": [],
            "mode": data.mode
        }

    context = build_document_context(relevant_chunks)

    if data.mode == "general" and not context:
        context = "No relevant passages were found in the document."

    try:
        answer = answer_document_question(
            question=data.question,
            context=context,
            mode=data.mode
        )

        return {
            "answer": answer,
            "sources": sorted({
                chunk["page"]
                for chunk in relevant_chunks
            }),
            "mode": data.mode
        }

    except ValueError as error:
        raise HTTPException(503, str(error))

    except RequestException:
        raise HTTPException(
            status_code=503,
            detail="AI service is currently unavailable."
        )

from database.academic_repository import get_document
from services.document_retrieval import (
    retrieve_relevant_chunks,
    build_document_context
)

DOCUMENT_ID = "8f520466-10a5-4726-bcd3-b5875af963c8"

document = get_document(DOCUMENT_ID)

if not document:
    raise ValueError("Test document not found.")

questions = [
    "Explain all projects in my resume",
    "List all my technical skills",
    "Summarize my experience"
]

for question in questions:
    print("\n" + "=" * 60)
    print("QUESTION:", question)

    chunks = retrieve_relevant_chunks(
        question,
        document["pages"]
    )

    print("Retrieved chunks:", len(chunks))
    print(build_document_context(chunks))


from database.academic_repository import get_document
from services.document_retrieval import (
    retrieve_relevant_chunks,
    build_document_context
)

DOCUMENT_ID = "c3ed9409-fb07-4eac-b2fd-98fb952fe5b2"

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

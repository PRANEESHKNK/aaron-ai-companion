
from database.academic_repository import (
    create_academic_tables,
    save_document,
    get_document,
    get_all_documents,
    delete_document
)

create_academic_tables()

test_data = {
    "page_count": 2,
    "character_count": 45,
    "pages": [
        {
            "page": 1,
            "text": "Introduction to Data Engineering."
        },
        {
            "page": 2,
            "text": "Data warehouses store analytical data."
        }
    ]
}

document_id = save_document(
    "test_document.pdf",
    test_data
)

print("Saved document:", document_id)

document = get_document(document_id)

print("Retrieved document:", document["filename"])
print("Extracted pages:", len(document["pages"]))

print("All documents:", len(get_all_documents()))

deleted = delete_document(document_id)

print("Test document deleted:", deleted)

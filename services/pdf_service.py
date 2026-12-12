
from io import BytesIO
from pypdf import PdfReader


MAX_PDF_SIZE = 15 * 1024 * 1024
MAX_PDF_PAGES = 200
MAX_EXTRACTED_CHARACTERS = 1_000_000


def extract_pdf_text(file_bytes: bytes) -> dict:
    """
    Extract text from an uploaded PDF in memory.
    Does not save the original PDF to a public directory.
    """

    if not file_bytes:
        raise ValueError("The uploaded PDF is empty.")

    if len(file_bytes) > MAX_PDF_SIZE:
        raise ValueError("PDF must be smaller than 15 MB.")

    if not file_bytes.startswith(b"%PDF-"):
        raise ValueError("The uploaded file is not a valid PDF.")

    try:
        reader = PdfReader(BytesIO(file_bytes), strict=True)

        if reader.is_encrypted:
            raise ValueError("Password-protected PDFs are not supported.")

        if len(reader.pages) > MAX_PDF_PAGES:
            raise ValueError("PDF cannot contain more than 200 pages.")

        extracted_pages = []
        total_characters = 0

        for page_number, page in enumerate(reader.pages, start=1):
            page_text = page.extract_text() or ""
            page_text = page_text.strip()

            total_characters += len(page_text)

            if total_characters > MAX_EXTRACTED_CHARACTERS:
                raise ValueError(
                    "Extracted PDF text exceeds the allowed limit."
                )

            if page_text:
                extracted_pages.append({
                    "page": page_number,
                    "text": page_text
                })

        if not extracted_pages:
            raise ValueError(
                "No readable text found. This may be a scanned PDF."
            )

        return {
            "page_count": len(reader.pages),
            "character_count": total_characters,
            "pages": extracted_pages
        }

    except ValueError:
        raise

    except Exception as error:
        raise ValueError("Unable to read this PDF.") from error

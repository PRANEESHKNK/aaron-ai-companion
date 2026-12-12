
import re
from collections import Counter


STOP_WORDS = {
    "the", "a", "an", "is", "are", "was", "were",
    "what", "which", "who", "when", "where", "why",
    "how", "do", "does", "did", "my", "me", "i",
    "you", "your", "and", "or", "of", "to", "in",
    "for", "on", "with", "about", "explain", "tell",
    "describe", "please", "give", "show"
}

BROAD_WORDS = {
    "all", "every", "complete", "entire",
    "list", "summarize", "summary", "overview"
}

SECTION_NAMES = {
    "SUMMARY",
    "TECHNICAL SKILLS",
    "EXPERIENCE",
    "PROJECTS",
    "CERTIFICATIONS & TRAINING",
    "EDUCATION"
}


def tokenize(text):
    words = re.findall(r"[a-zA-Z0-9+#.]+", text.lower())

    return [
        word for word in words
        if word not in STOP_WORDS and len(word) > 1
    ]


def split_into_sections(pages):
    sections = []

    for page_data in pages:
        page_number = page_data["page"]
        lines = page_data["text"].splitlines()

        current_heading = "DOCUMENT"
        current_lines = []

        for line in lines:
            cleaned = line.strip()

            if not cleaned:
                continue

            normalized = re.sub(
                r"\s+", " ", cleaned
            ).upper()

            if normalized in SECTION_NAMES:
                if current_lines:
                    sections.append({
                        "page": page_number,
                        "heading": current_heading,
                        "text": "\n".join(current_lines)
                    })

                current_heading = normalized
                current_lines = []
            else:
                current_lines.append(cleaned)

        if current_lines:
            sections.append({
                "page": page_number,
                "heading": current_heading,
                "text": "\n".join(current_lines)
            })

    return sections


def chunk_text(text, page, heading, chunk_size=150, overlap=30):
    words = text.split()
    chunks = []

    start = 0

    while start < len(words):
        end = min(start + chunk_size, len(words))

        chunk = " ".join(words[start:end]).strip()

        if chunk:
            chunks.append({
                "page": page,
                "heading": heading,
                "text": chunk
            })

        if end == len(words):
            break

        start = end - overlap

    return chunks


def chunk_document(pages):
    chunks = []

    sections = split_into_sections(pages)

    for section in sections:
        chunks.extend(
            chunk_text(
                section["text"],
                section["page"],
                section["heading"]
            )
        )

    return chunks


def retrieve_relevant_chunks(question, pages, top_k=5):
    question_tokens = tokenize(question)

    if not question_tokens:
        return []

    question_words = set(question_tokens)
    chunks = chunk_document(pages)

    is_broad_question = bool(
        question_words.intersection(BROAD_WORDS)
    )

    # Detect questions about a complete document section.
    section_aliases = {
        "PROJECTS": {
            "project", "projects", "portfolio",
            "repo", "repilot", "complai"
        },
        "EXPERIENCE": {
            "experience", "internship", "intern",
            "work", "employment"
        },
        "EDUCATION": {
            "education", "degree", "college",
            "university", "cgpa"
        },
        "TECHNICAL SKILLS": {
            "skills", "technologies", "technology",
            "programming", "languages"
        },
        "CERTIFICATIONS & TRAINING": {
            "certifications", "certificates",
            "training", "courses"
        },
        "SUMMARY": {
            "summary", "profile", "professional"
        }
    }

    requested_sections = []

    for section, aliases in section_aliases.items():
        if question_words.intersection(aliases):
            requested_sections.append(section)

    # Broad section question: return all chunks in that section.
    if is_broad_question and requested_sections:
        selected = [
            chunk for chunk in chunks
            if chunk["heading"] in requested_sections
        ]

        if selected:
            return selected

    # General broad question: return the whole document,
    # keeping each chunk associated with its page and heading.
    if is_broad_question:
        return chunks

    scored_chunks = []

    for chunk in chunks:
        searchable_text = (
            chunk["heading"] + " " + chunk["text"]
        )

        token_counts = Counter(tokenize(searchable_text))

        score = sum(
            token_counts[word]
            for word in question_words
        )

        if score > 0:
            scored_chunks.append({
                **chunk,
                "score": score
            })

    scored_chunks.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return scored_chunks[:top_k]


def build_document_context(relevant_chunks):
    if not relevant_chunks:
        return ""

    context_parts = []

    for chunk in relevant_chunks:
        context_parts.append(
            f"[Section: {chunk['heading']} | "
            f"Page: {chunk['page']}]\n"
            f"{chunk['text']}"
        )

    return "\n\n".join(context_parts)

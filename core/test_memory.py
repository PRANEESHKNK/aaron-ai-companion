
from core.memory_service import extract_memories

test_messages = [
    "I love reading horror novels.",
    "My favourite book is The Silent Patient.",
    "What are some good thriller books?",
    "I recently started learning Python."
]

for message in test_messages:

    print("\nUser:", message)

    extract_memories(message)

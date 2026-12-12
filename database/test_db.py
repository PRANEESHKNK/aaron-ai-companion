
from database.db import get_memories

print("\nAaron's stored memories:\n")

for category, memory in get_memories():
    print(f"{category}: {memory}")

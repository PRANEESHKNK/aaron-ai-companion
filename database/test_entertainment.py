
from database.entertainment_db import (
    create_entertainment_tables,
    get_entertainment_tables
)

# Create entertainment tables
create_entertainment_tables()

# Display all database tables
print("\nAaron Database Tables:")

for table in get_entertainment_tables():
    print("-", table)

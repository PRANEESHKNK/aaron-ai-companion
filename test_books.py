
from services.book_service import search_books

books = search_books("The Silent Patient")

for book in books[:5]:
    print("Title:", book["title"])
    print("Authors:", book["authors"])
    print("Year:", book["first_publish_year"])
    print("Cover ID:", book["cover_id"])
    print("-" * 40)

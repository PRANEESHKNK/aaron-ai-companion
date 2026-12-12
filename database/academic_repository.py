
import json
import sqlite3
import uuid

from database.db import get_connection


def create_academic_tables():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS academic_documents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            document_id TEXT NOT NULL UNIQUE,
            filename TEXT NOT NULL,
            page_count INTEGER NOT NULL,
            character_count INTEGER NOT NULL,
            extracted_pages TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


def save_document(filename, extracted_data):
    document_id = str(uuid.uuid4())

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO academic_documents (
                document_id,
                filename,
                page_count,
                character_count,
                extracted_pages
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            document_id,
            filename,
            extracted_data["page_count"],
            extracted_data["character_count"],
            json.dumps(extracted_data["pages"])
        ))

        connection.commit()

        return document_id

    finally:
        connection.close()


def get_document(document_id):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT
                document_id,
                filename,
                page_count,
                character_count,
                extracted_pages,
                created_at
            FROM academic_documents
            WHERE document_id = ?
        """, (document_id,))

        row = cursor.fetchone()

        if not row:
            return None

        return {
            "document_id": row[0],
            "filename": row[1],
            "page_count": row[2],
            "character_count": row[3],
            "pages": json.loads(row[4]),
            "created_at": row[5]
        }

    finally:
        connection.close()


def get_all_documents():
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT
                document_id,
                filename,
                page_count,
                character_count,
                created_at
            FROM academic_documents
            ORDER BY id DESC
        """)

        rows = cursor.fetchall()

        return [
            {
                "document_id": row[0],
                "filename": row[1],
                "page_count": row[2],
                "character_count": row[3],
                "created_at": row[4]
            }
            for row in rows
        ]

    finally:
        connection.close()


def delete_document(document_id):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            DELETE FROM academic_documents
            WHERE document_id = ?
        """, (document_id,))

        connection.commit()

        return cursor.rowcount > 0

    finally:
        connection.close()

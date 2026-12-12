import sqlite3

DB_NAME = "database/aaron.db"


def get_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def create_tables():

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()

    print("Conversations table created successfully!")

def save_message(role, message):

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO conversations (role, message)
        VALUES (?, ?)
    """, (role, message))

    connection.commit()
    connection.close()

    print("Message saved successfully!")

def get_messages():

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, role, message, created_at
        FROM conversations
        ORDER BY id
    """)

    messages = cursor.fetchall()

    connection.close()

    return messages

def load_conversation():

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT role, message
        FROM conversations
        ORDER BY id ASC
    """)

    rows = cursor.fetchall()

    connection.close()

    conversation = []

    for role, message in rows:

        conversation.append({
            "role": role,
            "content": message
        })

    return conversation

def create_memory_table():

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS memories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            memory TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()

    print("Aaron's memory table created successfully!")


def save_memory(category, memory):

    connection = get_connection()
    cursor = connection.cursor()

    # Check whether this memory already exists
    cursor.execute("""
        SELECT id FROM memories
        WHERE category = ? AND memory = ?
    """, (category, memory))

    existing_memory = cursor.fetchone()

    if existing_memory:
        print("Memory already exists!")
    else:
        cursor.execute("""
            INSERT INTO memories (category, memory)
            VALUES (?, ?)
        """, (category, memory))

        connection.commit()
        print("Memory saved successfully!")

    connection.close()


def get_memories():

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT category, memory
        FROM memories
        ORDER BY id ASC
    """)

    memories = cursor.fetchall()

    connection.close()

    return memories
def clear_conversation():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM conversations")

    conn.commit()
    conn.close()

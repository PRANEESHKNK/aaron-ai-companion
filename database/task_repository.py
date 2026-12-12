
import uuid
from datetime import datetime, timezone

from database.db import get_connection


def create_task_table():
    """Create the tasks table if it doesn't already exist."""

    conn = get_connection()

    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT DEFAULT '',
                date TEXT,
                time TEXT,
                priority TEXT DEFAULT 'Medium',
                category TEXT DEFAULT 'General',
                completed INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT
            )
        """)

        conn.commit()

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def create_task(task_data: dict):
    """Create and save a new task."""

    task_id = task_data.get("id") or str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()

    conn = get_connection()

    try:
        conn.execute("""
            INSERT INTO tasks (
                id, title, description, date, time,
                priority, category, completed, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            task_id,
            task_data["title"],
            task_data.get("description", ""),
            task_data.get("date"),
            task_data.get("time"),
            task_data.get("priority", "Medium"),
            task_data.get("category", "General"),
            int(task_data.get("completed", False)),
            created_at
        ))

        conn.commit()

        return get_task(task_id)

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def get_task(task_id: str):
    """Retrieve a single task."""

    conn = get_connection()

    try:
        row = conn.execute(
            "SELECT * FROM tasks WHERE id = ?",
            (task_id,)
        ).fetchone()

        return dict(row) if row else None

    finally:
        conn.close()


def get_tasks():
    """Retrieve all tasks."""

    conn = get_connection()

    try:
        rows = conn.execute("""
            SELECT * FROM tasks
            ORDER BY date ASC, time ASC, created_at DESC
        """).fetchall()

        return [dict(row) for row in rows]

    finally:
        conn.close()


def update_task(task_id: str, updates: dict):
    """Update selected task fields."""

    allowed_fields = {
        "title",
        "description",
        "date",
        "time",
        "priority",
        "category"
    }

    updates = {
        key: value
        for key, value in updates.items()
        if key in allowed_fields
    }

    if not updates:
        return get_task(task_id)

    updates["updated_at"] = datetime.now(timezone.utc).isoformat()

    columns = ", ".join(
        f"{column} = ?" for column in updates
    )

    values = list(updates.values())
    values.append(task_id)

    conn = get_connection()

    try:
        cursor = conn.execute(
            f"UPDATE tasks SET {columns} WHERE id = ?",
            values
        )

        conn.commit()

        if cursor.rowcount == 0:
            return None

        return get_task(task_id)

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def complete_task(task_id: str, completed: bool = True):
    """Mark a task as completed or pending."""

    conn = get_connection()

    try:
        cursor = conn.execute("""
            UPDATE tasks
            SET completed = ?, updated_at = ?
            WHERE id = ?
        """, (
            int(completed),
            datetime.now(timezone.utc).isoformat(),
            task_id
        ))

        conn.commit()

        if cursor.rowcount == 0:
            return None

        return get_task(task_id)

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


def delete_task(task_id: str):
    """Delete a task."""

    conn = get_connection()

    try:
        cursor = conn.execute(
            "DELETE FROM tasks WHERE id = ?",
            (task_id,)
        )

        conn.commit()

        return cursor.rowcount > 0

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()
from typing import Literal
from core.planner_ai_service import suggest_task
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
import requests
from api.auth import require_authentication

from database.task_repository import (
    create_task_table,
    create_task,
    get_tasks,
    update_task,
    complete_task,
    delete_task
)


router = APIRouter(
    prefix="/planner",
    tags=["AI Planner"],
    dependencies=[Depends(require_authentication)]
)


# REQUEST MODELS

class TaskCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)

    date: str | None = None
    time: str | None = None

    priority: Literal["Low", "Medium", "High"] = "Medium"
    category: str = Field(default="General", max_length=100)


class TaskUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)

    date: str | None = None
    time: str | None = None

    priority: Literal["Low", "Medium", "High"] | None = None
    category: str | None = Field(default=None, max_length=100)


class TaskCompletionRequest(BaseModel):
    completed: bool = True


# RESPONSE HELPER

def format_task(task):
    """Convert SQLite task data into API response format."""

    if task is None:
        return None

    task["completed"] = bool(task["completed"])

    return task


# DATABASE INITIALIZATION

@router.on_event("startup")
def initialize_planner():
    create_task_table()


# GET ALL TASKS

@router.get("/tasks")
def list_tasks():

    tasks = get_tasks()

    return {
        "tasks": [
            format_task(task)
            for task in tasks
        ]
    }


# CREATE TASK

@router.post(
    "/tasks",
    status_code=status.HTTP_201_CREATED
)
def add_task(data: TaskCreateRequest):

    try:
        task = create_task(data.model_dump())

        return {
            "message": "Task created successfully.",
            "task": format_task(task)
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to create task."
        )


# UPDATE TASK

@router.put("/tasks/{task_id}")
def edit_task(
    task_id: str,
    data: TaskUpdateRequest
):

    updates = data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No fields provided for update."
        )

    if "title" in updates and updates["title"] is None:
        raise HTTPException(400, "Task title cannot be empty.")

    if "priority" in updates and updates["priority"] is None:
        raise HTTPException(400, "Priority cannot be empty.")

    if "category" in updates and updates["category"] is None:
        raise HTTPException(400, "Category cannot be empty.")

    try:
        task = update_task(task_id, updates)

        if task is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found."
            )

        return {
            "message": "Task updated successfully.",
            "task": format_task(task)
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to update task."
        )


# COMPLETE / REOPEN TASK

@router.patch("/tasks/{task_id}/complete")
def change_task_completion(
    task_id: str,
    data: TaskCompletionRequest
):

    task = complete_task(
        task_id,
        data.completed
    )

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    return {
        "message": "Task completion updated.",
        "task": format_task(task)
    }


# DELETE TASK

@router.delete("/tasks/{task_id}")
def remove_task(task_id: str):

    deleted = delete_task(task_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    return {
        "message": "Task deleted successfully."
    }
# AI TASK SUGGESTION

class TaskSuggestionRequest(BaseModel):
    request: str = Field(min_length=3, max_length=1000)


@router.post("/suggest")
def generate_task_suggestion(data: TaskSuggestionRequest):

    try:
        suggestion = suggest_task(data.request)

        return {
            "message": "Task suggestion generated successfully.",
            "suggestion": suggestion
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except requests.RequestException:
        raise HTTPException(
            status_code=502,
            detail="AI service is temporarily unavailable."
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate task suggestion."
        )
"""Task routes."""

from typing import Annotated, Literal
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import NOT_AUTHENTICATED, TASK_NOT_FOUND
from app.models import Task, User
from app.schemas import (
    ErrorResponse,
    TaskCreate,
    TaskDeleteResponse,
    TaskRead,
    TaskUpdate,
)

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=TaskRead,
    responses={
        NOT_AUTHENTICATED.status: {
            "model": ErrorResponse,
            "description": NOT_AUTHENTICATED.message,
        },
    },
)
def create_task(
    body: TaskCreate,
    session: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(current_user)],
) -> TaskRead:
    """Create a task for the signed-in user. New tasks are not done. An empty title is a 422."""
    task = Task(
        id=str(uuid4()),
        user_id=user.id,
        title=body.title,
        notes=body.notes,
        due_date=body.due_date,
        done=False,
    )
    session.add(task)
    session.commit()
    return TaskRead(
        id=task.id,
        title=task.title,
        notes=task.notes,
        due_date=task.due_date,
        done=task.done,
    )


@router.get(
    "",
    response_model=list[TaskRead],
    responses={
        NOT_AUTHENTICATED.status: {
            "model": ErrorResponse,
            "description": NOT_AUTHENTICATED.message,
        },
    },
)
def list_tasks(
    session: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(current_user)],
    status_filter: Annotated[Literal["all", "open", "done"], Query(alias="status")] = "all",
    order: Annotated[Literal["asc", "desc"], Query()] = "asc",
) -> list[TaskRead]:
    """List the signed-in user's own tasks by due date, undated last."""
    query = select(Task).where(Task.user_id == user.id)
    if status_filter != "all":
        query = query.where(Task.done.is_(status_filter == "done"))
    due = Task.due_date.desc() if order == "desc" else Task.due_date.asc()
    tasks = session.scalars(query.order_by(Task.due_date.is_(None), due, Task.title)).all()
    return [_read(task) for task in tasks]


@router.patch(
    "/{task_id}",
    response_model=TaskRead,
    responses={
        NOT_AUTHENTICATED.status: {
            "model": ErrorResponse,
            "description": NOT_AUTHENTICATED.message,
        },
        TASK_NOT_FOUND.status: {
            "model": ErrorResponse,
            "description": TASK_NOT_FOUND.message,
        },
    },
)
def update_task(
    task_id: str,
    body: TaskUpdate,
    session: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(current_user)],
) -> TaskRead:
    """Partially update an owned task. Not owned or unknown is a 404; an empty title is a 422."""
    task = _owned_task(session, task_id, user)
    sent = body.model_fields_set
    if "title" in sent and body.title is not None:
        task.title = body.title
    if "notes" in sent:
        task.notes = body.notes
    if "due_date" in sent:
        task.due_date = body.due_date
    if "is_done" in sent and body.is_done is not None:
        task.done = body.is_done
    session.commit()
    return _read(task)


@router.get(
    "/{task_id}",
    response_model=TaskRead,
    responses={
        NOT_AUTHENTICATED.status: {
            "model": ErrorResponse,
            "description": NOT_AUTHENTICATED.message,
        },
        TASK_NOT_FOUND.status: {
            "model": ErrorResponse,
            "description": TASK_NOT_FOUND.message,
        },
    },
)
def get_task(
    task_id: str,
    session: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(current_user)],
) -> TaskRead:
    """Read an owned task. Not owned or unknown is a 404."""
    return _read(_owned_task(session, task_id, user))


@router.delete(
    "/{task_id}",
    response_model=TaskDeleteResponse,
    responses={
        NOT_AUTHENTICATED.status: {
            "model": ErrorResponse,
            "description": NOT_AUTHENTICATED.message,
        },
        TASK_NOT_FOUND.status: {
            "model": ErrorResponse,
            "description": TASK_NOT_FOUND.message,
        },
    },
)
def delete_task(
    task_id: str,
    session: Annotated[Session, Depends(get_db)],
    user: Annotated[User, Depends(current_user)],
) -> TaskDeleteResponse:
    """Permanently delete an owned task. Not owned or unknown is a 404 and nothing changes."""
    task = _owned_task(session, task_id, user)
    session.delete(task)
    session.commit()
    return TaskDeleteResponse(id=task_id, deleted=True)


def _owned_task(session: Session, task_id: str, user: User) -> Task:
    task = session.scalar(select(Task).where(Task.id == task_id, Task.user_id == user.id))
    if task is None:
        raise HTTPException(
            status_code=TASK_NOT_FOUND.status,
            detail={"code": TASK_NOT_FOUND.code, "message": TASK_NOT_FOUND.message},
        )
    return task


def _read(task: Task) -> TaskRead:
    return TaskRead(
        id=task.id,
        title=task.title,
        notes=task.notes,
        due_date=task.due_date,
        done=task.done,
    )

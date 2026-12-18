"""Task routes."""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import NOT_AUTHENTICATED
from app.models import Task, User
from app.schemas import ErrorResponse, TaskCreate, TaskRead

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

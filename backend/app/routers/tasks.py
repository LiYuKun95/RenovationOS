from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Task, Project, User, WorkflowStage
from app.schemas import TaskCreate, TaskUpdate, TaskResponse
from app.auth import get_current_active_user

router = APIRouter(prefix="/tasks", tags=["Tasks"])


def check_project_access(project_id: int, user_id: int, db: AsyncSession):
    pass


@router.get("/", response_model=List[TaskResponse])
async def list_tasks(
    project_id: int = None,
    is_completed: bool = None,
    stage: WorkflowStage = None,
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = select(Task).join(Project).where(Project.owner_id == current_user.id)
    
    if project_id:
        query = query.where(Task.project_id == project_id)
    if is_completed is not None:
        query = query.where(Task.is_completed == is_completed)
    if stage:
        query = query.where(Task.stage == stage)
    
    query = query.offset(skip).limit(limit).order_by(Task.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/today", response_model=List[TaskResponse])
async def get_today_tasks(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    today = datetime.utcnow().date()
    tomorrow = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow = tomorrow.replace(day=today.day + 1)
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    query = select(Task).join(Project).where(
        and_(
            Project.owner_id == current_user.id,
            Task.is_completed == False,
            Task.due_date >= today_start,
            Task.due_date < tomorrow
        )
    ).order_by(Task.priority.desc())
    
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Task).join(Project).where(
            Task.id == task_id,
            Project.owner_id == current_user.id
        )
    )
    task = result.scalar_one_or_none()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return task


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    task_data: TaskCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Project).where(
            Project.id == task_data.project_id,
            Project.owner_id == current_user.id
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")
    
    task = Task(**task_data.model_dump())
    db.add(task)
    await db.commit()
    await db.refresh(task)
    
    return task


@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Task).join(Project).where(
            Task.id == task_id,
            Project.owner_id == current_user.id
        )
    )
    task = result.scalar_one_or_none()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_data = task_data.model_dump(exclude_unset=True)
    
    if update_data.get("is_completed") and not task.is_completed:
        update_data["completed_at"] = datetime.utcnow()
    
    for field, value in update_data.items():
        setattr(task, field, value)
    
    await db.commit()
    await db.refresh(task)
    
    return task


@router.post("/{task_id}/complete", response_model=TaskResponse)
async def complete_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Task).join(Project).where(
            Task.id == task_id,
            Project.owner_id == current_user.id
        )
    )
    task = result.scalar_one_or_none()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task.is_completed = True
    task.completed_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(task)
    
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Task).join(Project).where(
            Task.id == task_id,
            Project.owner_id == current_user.id
        )
    )
    task = result.scalar_one_or_none()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    await db.delete(task)
    await db.commit()

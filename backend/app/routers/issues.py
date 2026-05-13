from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Issue, IssuePhoto, Photo, Project, User, IssueStatus
from app.schemas import IssueCreate, IssueUpdate, IssueResponse
from app.auth import get_current_active_user

router = APIRouter(prefix="/issues", tags=["Issues"])


@router.get("/", response_model=List[IssueResponse])
async def list_issues(
    project_id: int = None,
    status: IssueStatus = None,
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = select(Issue).join(Project).where(Project.owner_id == current_user.id)
    
    if project_id:
        query = query.where(Issue.project_id == project_id)
    if status:
        query = query.where(Issue.status == status)
    
    query = query.offset(skip).limit(limit).order_by(Issue.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{issue_id}", response_model=IssueResponse)
async def get_issue(
    issue_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Issue).join(Project).where(
            Issue.id == issue_id,
            Project.owner_id == current_user.id
        )
    )
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    
    return issue


@router.post("/", response_model=IssueResponse, status_code=status.HTTP_201_CREATED)
async def create_issue(
    issue_data: IssueCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Project).where(
            Project.id == issue_data.project_id,
            Project.owner_id == current_user.id
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")
    
    issue = Issue(
        **issue_data.model_dump(),
        reporter_id=current_user.id
    )
    db.add(issue)
    await db.commit()
    await db.refresh(issue)
    
    return issue


@router.put("/{issue_id}", response_model=IssueResponse)
async def update_issue(
    issue_id: int,
    issue_data: IssueUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Issue).join(Project).where(
            Issue.id == issue_id,
            Project.owner_id == current_user.id
        )
    )
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    
    update_data = issue_data.model_dump(exclude_unset=True)
    
    if update_data.get("status") == IssueStatus.RESOLVED and issue.status != IssueStatus.RESOLVED:
        update_data["resolved_at"] = datetime.utcnow()
    
    for field, value in update_data.items():
        setattr(issue, field, value)
    
    await db.commit()
    await db.refresh(issue)
    
    return issue


@router.post("/{issue_id}/resolve", response_model=IssueResponse)
async def resolve_issue(
    issue_id: int,
    resolution_note: str = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Issue).join(Project).where(
            Issue.id == issue_id,
            Project.owner_id == current_user.id
        )
    )
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    
    issue.status = IssueStatus.RESOLVED
    issue.resolved_at = datetime.utcnow()
    if resolution_note:
        issue.resolution_note = resolution_note
    
    await db.commit()
    await db.refresh(issue)
    
    return issue


@router.post("/{issue_id}/photos/{photo_id}", status_code=status.HTTP_201_CREATED)
async def add_photo_to_issue(
    issue_id: int,
    photo_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Issue).join(Project).where(
            Issue.id == issue_id,
            Project.owner_id == current_user.id
        )
    )
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    
    result = await db.execute(
        select(Photo).join(Project).where(
            Photo.id == photo_id,
            Project.owner_id == current_user.id
        )
    )
    photo = result.scalar_one_or_none()
    
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    issue_photo = IssuePhoto(issue_id=issue_id, photo_id=photo_id)
    db.add(issue_photo)
    await db.commit()
    
    return {"message": "Photo added to issue"}


@router.delete("/{issue_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_issue(
    issue_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Issue).join(Project).where(
            Issue.id == issue_id,
            Project.owner_id == current_user.id
        )
    )
    issue = result.scalar_one_or_none()
    
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    
    await db.delete(issue)
    await db.commit()

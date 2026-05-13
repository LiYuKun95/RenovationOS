from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Photo, Project, User, WorkflowStage
from app.schemas import PhotoCreate, PhotoResponse
from app.auth import get_current_active_user
from app.services.storage import storage_service

router = APIRouter(prefix="/photos", tags=["Photos"])


@router.get("/", response_model=List[PhotoResponse])
async def list_photos(
    project_id: int = None,
    stage: WorkflowStage = None,
    skip: int = 0,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = select(Photo).join(Project).where(Project.owner_id == current_user.id)
    
    if project_id:
        query = query.where(Photo.project_id == project_id)
    if stage:
        query = query.where(Photo.stage == stage)
    
    query = query.offset(skip).limit(limit).order_by(Photo.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{photo_id}", response_model=PhotoResponse)
async def get_photo(
    photo_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Photo).join(Project).where(
            Photo.id == photo_id,
            Project.owner_id == current_user.id
        )
    )
    photo = result.scalar_one_or_none()
    
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    return photo


@router.get("/{photo_id}/url")
async def get_photo_url(
    photo_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Photo).join(Project).where(
            Photo.id == photo_id,
            Project.owner_id == current_user.id
        )
    )
    photo = result.scalar_one_or_none()
    
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    url = storage_service.get_photo_url(photo.minio_path)
    return {"url": url}


@router.post("/upload", response_model=PhotoResponse, status_code=status.HTTP_201_CREATED)
async def upload_photo(
    project_id: int = Form(...),
    file: UploadFile = File(...),
    description: str = Form(None),
    stage: WorkflowStage = Form(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Project).where(
            Project.id == project_id,
            Project.owner_id == current_user.id
        )
    )
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    file_data = await file.read()
    minio_path = storage_service.upload_photo(
        project_id=project_id,
        filename=file.filename,
        file_data=file_data,
        content_type=file.content_type
    )
    
    photo = Photo(
        project_id=project_id,
        filename=file.filename,
        original_filename=file.filename,
        minio_path=minio_path,
        description=description,
        stage=stage or project.current_stage,
        uploaded_by_id=current_user.id
    )
    db.add(photo)
    await db.commit()
    await db.refresh(photo)
    
    return photo


@router.delete("/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_photo(
    photo_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Photo).join(Project).where(
            Photo.id == photo_id,
            Project.owner_id == current_user.id
        )
    )
    photo = result.scalar_one_or_none()
    
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    storage_service.delete_photo(photo.minio_path)
    
    await db.delete(photo)
    await db.commit()

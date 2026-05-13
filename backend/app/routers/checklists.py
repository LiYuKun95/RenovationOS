from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models import Checklist, ChecklistItem, Project, User
from app.schemas import (
    ChecklistCreate,
    ChecklistResponse,
    ChecklistItemCreate,
    ChecklistItemResponse,
    ChecklistItemUpdate
)
from app.auth import get_current_active_user
from app.services.checklist import generate_departure_checklist

router = APIRouter(prefix="/checklists", tags=["Checklists"])


@router.get("/", response_model=List[ChecklistResponse])
async def list_checklists(
    project_id: int = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    query = select(Checklist).join(Project).where(Project.owner_id == current_user.id)
    
    if project_id:
        query = query.where(Checklist.project_id == project_id)
    
    query = query.order_by(Checklist.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/{checklist_id}", response_model=ChecklistResponse)
async def get_checklist(
    checklist_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Checklist).join(Project).where(
            Checklist.id == checklist_id,
            Project.owner_id == current_user.id
        )
    )
    checklist = result.scalar_one_or_none()
    
    if not checklist:
        raise HTTPException(status_code=404, detail="Checklist not found")
    
    return checklist


@router.post("/", response_model=ChecklistResponse, status_code=status.HTTP_201_CREATED)
async def create_checklist(
    checklist_data: ChecklistCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Project).where(
            Project.id == checklist_data.project_id,
            Project.owner_id == current_user.id
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")
    
    items_data = checklist_data.items or []
    checklist = Checklist(
        project_id=checklist_data.project_id,
        name=checklist_data.name,
        checklist_type=checklist_data.checklist_type,
        is_departure=checklist_data.is_departure
    )
    db.add(checklist)
    await db.flush()
    
    for item_data in items_data:
        item = ChecklistItem(
            checklist_id=checklist.id,
            **item_data.model_dump()
        )
        db.add(item)
    
    await db.commit()
    await db.refresh(checklist)
    
    return checklist


@router.post("/generate-departure/{project_id}", response_model=ChecklistResponse)
async def generate_departure_checklist_for_project(
    project_id: int,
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
    
    generated = generate_departure_checklist(project.current_stage.value)
    
    tools_checklist = Checklist(
        project_id=project_id,
        name=f"Tools Checklist - {project.current_stage.value.title()}",
        checklist_type="tools",
        is_departure=True
    )
    db.add(tools_checklist)
    await db.flush()
    
    for item in generated["tools"]:
        checklist_item = ChecklistItem(
            checklist_id=tools_checklist.id,
            item_name=item["item_name"],
            category=item["category"],
            quantity=item["quantity"],
            is_checked=False
        )
        db.add(checklist_item)
    
    materials_checklist = Checklist(
        project_id=project_id,
        name=f"Materials Checklist - {project.current_stage.value.title()}",
        checklist_type="materials",
        is_departure=True
    )
    db.add(materials_checklist)
    await db.flush()
    
    for item in generated["materials"]:
        checklist_item = ChecklistItem(
            checklist_id=materials_checklist.id,
            item_name=item["item_name"],
            category=item["category"],
            quantity=item["quantity"],
            is_checked=False
        )
        db.add(checklist_item)
    
    await db.commit()
    await db.refresh(tools_checklist)
    
    return tools_checklist


@router.put("/{checklist_id}/items/{item_id}", response_model=ChecklistItemResponse)
async def update_checklist_item(
    checklist_id: int,
    item_id: int,
    item_data: ChecklistItemUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(ChecklistItem).join(Checklist).join(Project).where(
            ChecklistItem.id == item_id,
            Checklist.id == checklist_id,
            Project.owner_id == current_user.id
        )
    )
    item = result.scalar_one_or_none()
    
    if not item:
        raise HTTPException(status_code=404, detail="Checklist item not found")
    
    update_data = item_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)
    
    await db.commit()
    await db.refresh(item)
    
    return item


@router.post("/{checklist_id}/items/{item_id}/toggle", response_model=ChecklistItemResponse)
async def toggle_checklist_item(
    checklist_id: int,
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(ChecklistItem).join(Checklist).join(Project).where(
            ChecklistItem.id == item_id,
            Checklist.id == checklist_id,
            Project.owner_id == current_user.id
        )
    )
    item = result.scalar_one_or_none()
    
    if not item:
        raise HTTPException(status_code=404, detail="Checklist item not found")
    
    item.is_checked = not item.is_checked
    await db.commit()
    await db.refresh(item)
    
    return item


@router.delete("/{checklist_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_checklist(
    checklist_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    result = await db.execute(
        select(Checklist).join(Project).where(
            Checklist.id == checklist_id,
            Project.owner_id == current_user.id
        )
    )
    checklist = result.scalar_one_or_none()
    
    if not checklist:
        raise HTTPException(status_code=404, detail="Checklist not found")
    
    await db.delete(checklist)
    await db.commit()

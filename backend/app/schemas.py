from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr
from app.models import WorkflowStage, IssueStatus


class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    phone: Optional[str] = None


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None


class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    address: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    current_stage: Optional[WorkflowStage] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_active: Optional[bool] = None


class ProjectResponse(ProjectBase):
    id: int
    owner_id: int
    current_stage: WorkflowStage
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    stage: Optional[WorkflowStage] = WorkflowStage.PLANNING
    due_date: Optional[datetime] = None
    priority: Optional[int] = 0


class TaskCreate(TaskBase):
    project_id: int
    assigned_user_id: Optional[int] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    stage: Optional[WorkflowStage] = None
    assigned_user_id: Optional[int] = None
    due_date: Optional[datetime] = None
    is_completed: Optional[bool] = None
    priority: Optional[int] = None


class TaskResponse(TaskBase):
    id: int
    project_id: int
    assigned_user_id: Optional[int]
    is_completed: bool
    completed_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class PhotoBase(BaseModel):
    description: Optional[str] = None
    stage: Optional[WorkflowStage] = None
    taken_at: Optional[datetime] = None


class PhotoCreate(PhotoBase):
    project_id: int


class PhotoResponse(PhotoBase):
    id: int
    project_id: int
    filename: str
    original_filename: Optional[str]
    minio_path: str
    uploaded_by_id: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True


class IssueBase(BaseModel):
    title: str
    description: Optional[str] = None
    priority: Optional[int] = 0


class IssueCreate(IssueBase):
    project_id: int
    assigned_user_id: Optional[int] = None


class IssueUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[IssueStatus] = None
    priority: Optional[int] = None
    assigned_user_id: Optional[int] = None
    resolution_note: Optional[str] = None


class IssueResponse(IssueBase):
    id: int
    project_id: int
    status: IssueStatus
    reporter_id: int
    assigned_user_id: Optional[int]
    resolved_at: Optional[datetime]
    resolution_note: Optional[str]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ChecklistItemBase(BaseModel):
    item_name: str
    quantity: Optional[int] = 1
    category: Optional[str] = None
    notes: Optional[str] = None


class ChecklistItemCreate(ChecklistItemBase):
    pass


class ChecklistItemUpdate(BaseModel):
    is_checked: Optional[bool] = None
    quantity: Optional[int] = None
    notes: Optional[str] = None


class ChecklistItemResponse(ChecklistItemBase):
    id: int
    checklist_id: int
    is_checked: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class ChecklistBase(BaseModel):
    name: str
    checklist_type: Optional[str] = None
    is_departure: Optional[bool] = False


class ChecklistCreate(ChecklistBase):
    project_id: int
    items: Optional[List[ChecklistItemCreate]] = None


class ChecklistResponse(ChecklistBase):
    id: int
    project_id: int
    created_at: datetime
    items: List[ChecklistItemResponse] = []
    
    class Config:
        from_attributes = True


class HealthResponse(BaseModel):
    status: str
    version: str
    services: dict

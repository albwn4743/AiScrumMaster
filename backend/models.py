from pydantic import BaseModel, Field
from datetime import date,datetime
from typing import Optional,List

class Tasks(BaseModel):
    id: Optional[int] = None
    name: str
    days: Optional[int] = None
    lastDate: Optional[date] = None
    sprintId: Optional[int] = None

class TasksBase(BaseModel):
    title: str
    description:str
    status:str = Field(default="pending")
    priority: str 
    lastDate: date
    sprintId: Optional[int] = None
class EditTasks(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = "pending"
    priority: Optional[str] = None
    lastDate: Optional[date] = None
    sprintId: Optional[int] = None
class Employee(BaseModel):
    empID: int
    name: str
    email:str
    

class Sprints(BaseModel):
    id: Optional[int] = None
    name: str
    startDate: date
    endDate: date
    description: Optional[str] = None
    status: str = Field(default="Planning")
    tasks: List[Tasks] = []

class SprintBase(BaseModel):
    name: str
    startDate: Optional[date] = None
    endDate: Optional[date] = None
    description: Optional[str] = None
    status: str = Field(default="Planning")

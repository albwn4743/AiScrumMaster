from fastapi import FastAPI, HTTPException, Depends, Path, Body,Request
from fastapi.middleware.cors import CORSMiddleware
from models import Tasks, Sprints, SprintBase, TasksBase, EditTasks
from database import session
from database import engine
from sqlalchemy.orm import Session
import database_Models
from datetime import date
from clerk_backend_api import Clerk
import os
os.environ["CLERK_API_KEY"] = "sk_test_oN9F0NDPhzRV5aTBFVx4h39kdc3yBxBVVHvTIRfRkZ"
from clerk_backend_api import Clerk
clerk = Clerk()

app = FastAPI()
database_Models.Base.metadata.create_all(bind=engine)
clerk=Clerk()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
async def get_current_user(request: Request):
    auth_header = request.headers.get("authorization")
    if not auth_header:
        raise HTTPException(status_code=401, detail="Missing auth header")
    token = auth_header.split(" ")[1]
    session = clerk.sessions.verify_token(token)
    if not session or not session.user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = clerk.users.get_user(session.user_id)
    return user
sprint = [
    {
        "name": "Build an API",
        "startDate": date(2025, 1, 20),
        "endDate": date(2025, 1, 22),
        "description": "Nothing",
        "status": "Planned"
        ""
    },
    {
        "name": "Create the UI",
        "startDate": date(2025, 1, 24),
        "endDate": date(2025, 2, 1),
        "description": "Pinne parayam",
        "status": "Active"
    },
    {
        "name": "Connect with backend",
        "startDate": date(2025, 1, 30),
        "endDate": date(2025, 2, 12),
        "description": "Onnulla",
        "status": "Completed"
    },
    {
        "name": "Deploy in web Server",
        "startDate": date(2025, 2, 2),
        "endDate": date(2025, 2, 22),
        "description": "Podave",
        "status": "Planned"
    }
]

def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()

def init_db():
    db = session()
    try:
        count = db.query(database_Models.Sprints).count()
        if count == 0:
            for sprint_data in sprint:
                db.add(database_Models.Sprints(**sprint_data))
            db.commit()
    finally:
        db.close()

init_db() 

@app.get("/sprints")
def get_sprints(db: Session = Depends(get_db)):
    db_sprints = db.query(database_Models.Sprints).all()
    # Map database fields to frontend expected fields
    sprints_response = []
    for sprint in db_sprints:
        sprints_response.append({
            "id": sprint.sprint_ID,  # Map sprint_ID to id
            "name": sprint.name,
            "startDate": sprint.startDate,
            "endDate": sprint.endDate,
            "description": sprint.description,
            "status": sprint.status,
            "empEmail":sprint.empEmail
        })
    return sprints_response

@app.post("/sprints")
def create_sprint(sprint: SprintBase, db: Session = Depends(get_db)):
    new_sprint = database_Models.Sprints(
        name=sprint.name,
        description=sprint.description,
        startDate=sprint.startDate,
        endDate=sprint.endDate,
        status=sprint.status or "Planning",
        empEmail=sprint.empEmail
    )
    db.add(new_sprint)
    db.commit()
    db.refresh(new_sprint)
    return {"message": "Sprint created successfully", "sprint": {
        "id": new_sprint.sprint_ID,
        "name": new_sprint.name,
        "startDate": new_sprint.startDate,
        "endDate": new_sprint.endDate,
        "description": new_sprint.description,
        "status": new_sprint.status,
        "empEmail":new_sprint.empEmail
    }}

@app.delete("/sprints/{sprint_id}")
def delete_sprint(sprint_id: int = Path(..., description="ID of the sprint to delete"), db: Session = Depends(get_db)):
    sprint = db.query(database_Models.Sprints).filter(database_Models.Sprints.sprint_ID == sprint_id).first()
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    
    # Delete associated tasks first
    db.query(database_Models.Tasks).filter(database_Models.Tasks.sprint_ID == sprint_id).delete()
    
    db.delete(sprint)
    db.commit()
    return {"message": f"Sprint {sprint_id} deleted successfully"}

@app.get("/tasks")
def get_tasks(db: Session = Depends(get_db)):
    db_tasks = db.query(database_Models.Tasks).all()
    # Map database fields to frontend expected fields
    tasks_response = []
    for task in db_tasks:
        tasks_response.append({
            "id":task.task_ID,
            "title": task.title,
            "description": task.description,
            "status": "pending",
            "priority": task.priority,
            "lastDate": task.endDate,  # must be string "YYYY-MM-DD"
            "sprintId": task.sprint_ID  # Correct attribute name
    })

    return tasks_response

@app.post("/tasks")
def create_tasks(task: TasksBase, db: Session = Depends(get_db)):
    new_task = database_Models.Tasks(
        title=task.title,            # use title here!
        description=task.description,
        status=task.status,
        priority=task.priority,           # only if your DB model has 'days'
        endDate=task.lastDate,
        sprint_ID=task.sprintId,
        createdDate=date.today()
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return {"message": "Task created successfully", "task": {
        "id": new_task.task_ID,
        "title": new_task.title,
        "description": new_task.description,
        "status": new_task.status,
        "priority": new_task.priority,
        "lastDate": new_task.endDate,
        "sprintId": new_task.sprint_ID
    }}

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int = Path(..., description="ID of the task to delete"), db: Session = Depends(get_db)):
    task = db.query(database_Models.Tasks).filter(database_Models.Tasks.task_ID == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return {"message": f"Task {task_id} deleted successfully"}

@app.put("/tasks/{task_id}")
def edit_task(task_id: int, updated_task: EditTasks, db: Session = Depends(get_db)):
    task=db.query(database_Models.Tasks).filter(database_Models.Tasks.task_ID==task_id).first()
    task.title = updated_task.title or task.title
    task.description = updated_task.description or task.description
    task.status = updated_task.status or task.status
    task.priority = updated_task.priority or task.priority
    task.endDate = updated_task.lastDate or task.endDate
    db.commit()
    db.refresh(task)
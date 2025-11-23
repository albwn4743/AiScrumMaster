from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy import Column, Integer, String, Float, Date, VARCHAR, ForeignKey
from sqlalchemy.orm import relationship


Base = declarative_base()


class Products(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    Name = Column(String)
    description = Column(String)
    price = Column(Float)
    stock = Column(Integer)


class Employee(Base):
    __tablename__ = "employee"
    empID = Column(Integer, primary_key=True)  # Single primary key
    name = Column(VARCHAR(50))
    email = Column(VARCHAR(100), unique=True, nullable=False)  # Make email unique, not primary key
    sprints = relationship("Sprints", back_populates="employee")


class Sprints(Base):
    __tablename__ = "sprints"
    sprint_ID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    startDate = Column(Date)
    endDate = Column(Date)
    description = Column(VARCHAR(1000))
    status = Column(VARCHAR(20), default="Planning")

    # Foreign key should match the referenced column and type (here Employee.email is VARCHAR)
    empEmail = Column(VARCHAR(100), ForeignKey("employee.email"))
    employee = relationship("Employee", back_populates="sprints")

    tasks = relationship("Tasks", back_populates="sprint")


class Tasks(Base):
    __tablename__ = "tasks"
    task_ID = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String, nullable=False)
    description = Column(VARCHAR(1000))
    status = Column(VARCHAR(20), default="Pending")
    priority = Column(VARCHAR(20))
    createdDate = Column(Date)
    endDate = Column(Date)

    sprint_ID = Column(Integer, ForeignKey("sprints.sprint_ID"))
    sprint = relationship("Sprints", back_populates="tasks")

// src/User.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";
import "./User.css";

function User() {
  const { user } = useUser();  
  const [sprints, setSprints] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showSprints, setShowSprints] = useState({});

  useEffect(() => {
    fetchSprints();
    fetchTasks();
  }, []);

  const fetchSprints = async () => {
    const res = await axios.get("http://127.0.0.1:8000/sprints");
    setSprints(res.data);
  };

  const fetchTasks = async () => {
    const res = await axios.get("http://127.0.0.1:8000/tasks");
    setTasks(res.data);
  };

  const toggleSprint = (sprintId) => {
    setShowSprints(prev => ({ ...prev, [sprintId]: !prev[sprintId] }));
  };

  return (
    <div className="user-container">
      <h2>Hello, {user ? user.firstName || user.fullName || user.emailAddress : "User"}</h2>
      <h4>Below Shown is the Tasks for you</h4>
      {sprints.map(sprint => (
        <div key={sprint.id} className="sprint-section">
          <h3>{sprint.name}</h3>
          <p>{sprint.description}</p>
          <button onClick={() => toggleSprint(sprint.id)}>
            {showSprints[sprint.id] ? "Hide Tasks" : "Show Tasks"}
          </button>
          {showSprints[sprint.id] && (
            <div className="tasks-list">
              {tasks.filter(task => task.sprintId === sprint.id).map(task => (
                <div key={task.id} className="task-item">
                  <h4>{task.title}</h4>
                  <p>{task.description}</p>
                  <p>Status: {task.status}</p>
                  <p>Priority: {task.priority}</p>
                  <p>Days: {task.days}</p>
                  <p>Last Date: {task.lastDate}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default User;

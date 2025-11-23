import React, { useState, useEffect } from "react";
import "./SprintManager.css"
import axios from "axios";
import { useSession } from "@clerk/clerk-react";


function SprintManager() {
  const [sprints, setSprints] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newSprint, setNewSprint] = useState({ name: "", description: "", startDate: "", endDate: "",empEmail:"" });
  const [newTask, setNewTask] = useState({ title: "", description: "", priority: "", days: "", lastDate: "" });
  const [selectedSprints, setSelectedSprints] = useState({});
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskData, setEditingTaskData] = useState({});
  const { session } = useSession();

  useEffect(() => {
    fetchSprints();
    fetchTasks();
  }, []);
  const axiosInstance = React.useMemo(() => axios.create({
    baseURL: "http://127.0.0.1:8000",
    headers: {
      Authorization: `Bearer ${session?.idToken}`
    }
  }), [session]);

  // Fetch data only when session is ready
  useEffect(() => {
    if(session) {
      fetchSprints();
      fetchTasks();
    }
  }, [session]);

  const fetchSprints = async () => {
    const res = await axiosInstance.get("/sprints");
    setSprints(res.data);
  };

  const fetchTasks = async () => {
    const res = await axiosInstance.get("/tasks");
    setTasks(res.data);
  };

  const handleSprintChange = (e) => setNewSprint({ ...newSprint, [e.target.name]: e.target.value });
  const handleTaskChange = (e) => setNewTask({ ...newTask, [e.target.name]: e.target.value });

  const addSprint = async (e) => {
    e.preventDefault();
    await axiosInstance.post("/sprints", newSprint);
    setNewSprint({ name: "", description: "", startDate: "", endDate: "", empEmail:"" });
    fetchSprints();
  };

  const deleteSprint = async (id) => {
    await axiosInstance.delete(`/sprints/${id}`);
    setSelectedSprints(prev => {
      const newSelected = { ...prev };
      delete newSelected[id];
      return newSelected;
    });
    fetchSprints();
    fetchTasks();
  };

  const addTask = async (e, sprintId) => {
    e.preventDefault();
    await axiosInstance.post("/tasks", {
      title: newTask.title,
      description: newTask.description,
      status: "pending",
      priority: newTask.priority,
      days: newTask.days,
      lastDate: newTask.lastDate,
      sprintId: sprintId
    });
    setNewTask({ title: "", description: "", days: "", lastDate: "", priority: "" });
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await axiosInstance.delete(`/tasks/${id}`);
    fetchTasks();
  };

  const editTask = async (id, updatedTask) => {
    await axiosInstance.put(`/tasks/${id}`, updatedTask);
    fetchTasks();
    setEditingTaskId(null);
    setEditingTaskData({});
  };

  const startEditingTask = (task) => {
    setEditingTaskId(task.id);
    setEditingTaskData({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      days: task.days,
      lastDate: task.lastDate,
      sprintId: task.sprintId
    });
  };

  const handleEditTaskChange = (e) => setEditingTaskData({ ...editingTaskData, [e.target.name]: e.target.value });
  const submitEditTask = async (e) => {
    e.preventDefault();
    await editTask(editingTaskId, editingTaskData);
  };

  const toggleSprintTasks = (sprintId) => setSelectedSprints(prev => ({ ...prev, [sprintId]: !prev[sprintId] }));

  return (
    <div className="container">
      <h2>Sprint Manager</h2>
      {/* Sprint Adding Form */}
      <form className="form" onSubmit={addSprint}>
        <input name="name" placeholder="Sprint Name" value={newSprint.name} onChange={handleSprintChange} required />
        <input name="description" placeholder="Description" value={newSprint.description} onChange={handleSprintChange} required />
        <input name="startDate" type="date" value={newSprint.startDate} onChange={handleSprintChange} required />
        <input name="endDate" type="date" value={newSprint.endDate} onChange={handleSprintChange} required />
        <input name="EmployeeEmail" placeholder="Employee Email" value={newSprint.empEmail} onChange={handleSprintChange} required />
        <button type="submit">Add Sprint</button>
      </form>
      <h3>All Sprints</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th><th>Description</th><th>Start Date</th><th>End Date</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sprints.map((sprint) => (
            <React.Fragment key={sprint.id}>
              <tr>
                <td>{sprint.name}</td>
                <td>{sprint.description}</td>
                <td>{sprint.startDate}</td>
                <td>{sprint.endDate}</td>
                <td>{sprint.status}</td>
                <td>
                  <button onClick={() => toggleSprintTasks(sprint.id)}>
                    {selectedSprints[sprint.id] ? "Hide Tasks" : "Show Tasks"}
                  </button>
                  <button onClick={() => deleteSprint(sprint.id)} className="danger">Delete</button>
                </td>
              </tr>
              {selectedSprints[sprint.id] && (
                <tr>
                  <td colSpan="6">
                    <b>Tasks for this Sprint</b>
                    <TaskList
                      tasks={tasks.filter(t => t.sprintId === sprint.id)}
                      deleteTask={deleteTask}
                      startEditingTask={startEditingTask}
                      editingTaskId={editingTaskId}
                      editingTaskData={editingTaskData}
                      handleEditTaskChange={handleEditTaskChange}
                      submitEditTask={submitEditTask}
                      setEditingTaskId={setEditingTaskId}
                    />
                    {/* Task Adding Form (per Sprint) */}
                    <form className="form" style={{ marginTop: "10px", marginBottom: "10px" }} onSubmit={(e) => addTask(e, sprint.id)}>
                      <input name="title" placeholder="Task Name" value={newTask.title} onChange={handleTaskChange} required />
                      <input name="description" placeholder="Enter task Description" value={newTask.description} onChange={handleTaskChange} required />
                      <input name="days" type="number" placeholder="Days to finish" value={newTask.days} onChange={handleTaskChange} required />
                      <select name="priority" value={newTask.priority} onChange={handleTaskChange} required>
                        <option value="">Select Priority</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                      <input name="lastDate" type="date" placeholder="Last Date" value={newTask.lastDate} onChange={handleTaskChange} required />
                      <button type="submit">Add Task</button>
                    </form>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// TaskList for inline editing
function TaskList({ tasks, deleteTask, startEditingTask, editingTaskId, editingTaskData, handleEditTaskChange, submitEditTask, setEditingTaskId }) {
  if (tasks.length === 0) return <div>No tasks</div>;
  return (
    <table className="small-table">
      <thead>
        <tr>
          <th>Title</th><th>Description</th><th>Status</th><th>Priority</th><th>Days</th><th>Last Date</th><th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map(task => (
          <tr key={task.id}>
            {editingTaskId === task.id ? (
              <>
                <td><input name="title" value={editingTaskData.title || ""} onChange={handleEditTaskChange} /></td>
                <td><input name="description" value={editingTaskData.description || ""} onChange={handleEditTaskChange} /></td>
                <td>
                  <select name="status" value={editingTaskData.status || ""} onChange={handleEditTaskChange}>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                  </select>
                </td>
                <td>
                  <select name="priority" value={editingTaskData.priority || ""} onChange={handleEditTaskChange}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </td>
                <td><input name="days" type="number" value={editingTaskData.days || ""} onChange={handleEditTaskChange} /></td>
                <td><input name="lastDate" type="date" value={editingTaskData.lastDate || ""} onChange={handleEditTaskChange} /></td>
                <td>
                  <button onClick={submitEditTask}>Save</button>
                  <button onClick={() => setEditingTaskId(null)}>Cancel</button>
                </td>
              </>
            ) : (
              <>
                <td>{task.title}</td>
                <td>{task.description}</td>
                <td>{task.status}</td>
                <td>{task.priority}</td>
                <td>{task.days}</td>
                <td>{task.lastDate}</td>
                <td>
                  <button onClick={() => deleteTask(task.id)} className="danger">Delete</button>
                  <button onClick={() => startEditingTask(task)}>Edit</button>
                </td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default SprintManager;

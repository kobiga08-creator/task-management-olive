
import React, { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [isRegister, setIsRegister] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    dueDate: ""
  };

  const [form, setForm] = useState(emptyForm);

  const [auth, setAuth] = useState({
    name: "",
    email: "",
    password: ""
  });

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  useEffect(() => {
    if (token) {
      loadTasks();
    }
  }, [token]);

  const loadTasks = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load tasks");
      }

      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setLoading(true);

      const endpoint = isRegister
        ? "/auth/register"
        : "/auth/login";

      const body = isRegister
        ? auth
        : {
            email: auth.email,
            password: auth.password
          };

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setTasks([]);
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
  };

  const handleFormChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const saveTask = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.title.trim()) {
      setMessage("Please enter task title");
      return;
    }

    try {
      setLoading(true);

      const url = editingId
        ? `${API}/tasks/${editingId}`
        : `${API}/tasks`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save task");
      }

      setForm(emptyForm);
      setEditingId(null);
      setMessage(editingId ? "Task updated successfully!" : "Task added successfully!");

      await loadTasks();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const editTask = (task) => {
    setEditingId(task.id);

    setForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "Pending",
      priority: task.priority || "Medium",
      dueDate: task.dueDate
        ? String(task.dueDate).slice(0, 10)
        : ""
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteTask = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API}/tasks/${id}`, {
        method: "DELETE",
        headers
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Unable to delete task");
      }

      setMessage("Task deleted successfully!");
      await loadTasks();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updateStatus = async (task, status) => {
    try {
      const response = await fetch(`${API}/tasks/${task.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          priority: task.priority,
          dueDate: task.dueDate,
          status
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status");
      }

      await loadTasks();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      (task.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (task.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const progressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand-icon">✓</div>

          <h1>Task Manager</h1>
          <p className="auth-subtitle">
            Organize your work. Achieve your goals.
          </p>

          <div className="auth-tabs">
            <button
              className={!isRegister ? "active" : ""}
              onClick={() => {
                setIsRegister(false);
                setMessage("");
              }}
            >
              Login
            </button>

            <button
              className={isRegister ? "active" : ""}
              onClick={() => {
                setIsRegister(true);
                setMessage("");
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuth}>
            {isRegister && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={auth.name}
                  onChange={(e) =>
                    setAuth({ ...auth, name: e.target.value })
                  }
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={auth.email}
                onChange={(e) =>
                  setAuth({ ...auth, email: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={auth.password}
                onChange={(e) =>
                  setAuth({ ...auth, password: e.target.value })
                }
                required
              />
            </div>

            {message && (
              <div className="message error">{message}</div>
            )}

            <button
              className="primary-button full-button"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                ? "Create Account"
                : "Login"}
            </button>
          </form>

          <p className="auth-footer">
            Manage your tasks with simplicity.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-page">
      <header className="topbar">
        <div className="topbar-brand">
          <div className="small-brand-icon">✓</div>
          <span>Task Manager</span>
        </div>

        <div className="user-section">
          <span>
            Welcome, <strong>{user?.name || "User"}</strong>
          </span>

          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard">
        <div className="welcome-section">
          <div>
            <h1>Dashboard</h1>
            <p>Manage your tasks and stay productive.</p>
          </div>
        </div>

        {message && (
          <div className="message success">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon olive">▤</div>
            <div>
              <p>Total Tasks</p>
              <h2>{totalTasks}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">◷</div>
            <div>
              <p>Pending</p>
              <h2>{pendingTasks}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">↻</div>
            <div>
              <p>In Progress</p>
              <h2>{progressTasks}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <p>Completed</p>
              <h2>{completedTasks}</h2>
            </div>
          </div>
        </section>

        <section className="task-form-card">
          <div className="section-heading">
            <div>
              <h2>{editingId ? "Edit Task" : "Add New Task"}</h2>
              <p>
                {editingId
                  ? "Update your task details"
                  : "Create a new task to get started"}
              </p>
            </div>
          </div>

          <form onSubmit={saveTask}>
            <div className="form-grid">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleFormChange}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Enter task description"
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleFormChange}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="form-actions">
              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : editingId
                  ? "Update Task"
                  : "+ Add Task"}
              </button>
            </div>
          </form>
        </section>

        <section className="task-list-card">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>View and manage all your tasks</p>
            </div>
            <span className="task-count">
              {filteredTasks.length} Tasks
            </span>
          </div>

          <div className="toolbar">
            <input
              className="search-input"
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option>All</option>
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>

          {loading && tasks.length === 0 ? (
            <div className="empty-state">Loading tasks...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>No tasks found</h3>
              <p>Add a new task or change your search.</p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <div className="task-item" key={task.id}>
                  <div className="task-main">
                    <div className="task-title-row">
                      <h3>{task.title}</h3>

                      <span
                        className={`priority-badge ${(task.priority || "Medium").toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <p className="task-description">
                      {task.description || "No description"}
                    </p>

                    <div className="task-meta">
                      <span className={`status-badge ${(task.status || "Pending").toLowerCase().replace(" ", "-")}`}>
                        {task.status}
                      </span>

                      {task.dueDate && (
                        <span className="due-date">
                          Due: {String(task.dueDate).slice(0, 10)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="task-actions">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        updateStatus(task, e.target.value)
                      }
                      aria-label="Change task status"
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>

                    <button
                      className="edit-button"
                      onClick={() => editTask(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="footer">
          Task Manager · Stay Organized, Stay Productive
        </footer>
      </main>
    </div>
  );
}

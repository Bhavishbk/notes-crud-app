import React, { useEffect, useState } from "react";
import { API } from "../api";
import "./MessageApp.css";

const MessageApp = () => {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("personal");
  const [priority, setPriority] = useState("medium");
  const [tags, setTags] = useState("");
  const [messages, setMessages] = useState([]);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const categoryEmojis = {
    work: "💼",
    personal: "👤",
    ideas: "💡",
    todo: "✅",
    reminder: "🔔"
  };

  const priorityEmojis = {
    low: "🟢",
    medium: "🟡",
    high: "🔴"
  };

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      if (searchTerm) params.append("search", searchTerm);
      if (filterCategory !== "all") params.append("category", filterCategory);
      if (filterPriority !== "all") params.append("priority", filterPriority);
      params.append("sortBy", sortBy);

      console.log("Fetching messages with params:", params.toString());
      const res = await API.get(`/?${params}`);
      console.log("Messages received:", res.data);
      setMessages(res.data);
    } catch (err) {
      console.error("Error fetching messages:", err);
      setError("Failed to load messages. Make sure backend is running on http://localhost:5000");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get("/stats/dashboard");
      console.log("Stats received:", res.data);
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
      // Don't show error for stats - it's optional
    }
  };

  useEffect(() => {
    fetchMessages();
    fetchStats();
  }, [searchTerm, filterCategory, filterPriority, sortBy]);

  const handleSubmit = async () => {
    if (text.trim() === "") {
      setError("Please enter a message");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const messageData = {
        text,
        category,
        priority,
        tags: tags.split(",").map(tag => tag.trim()).filter(tag => tag)
      };

      console.log("Submitting message:", messageData);

      if (editId) {
        console.log("Updating message:", editId);
        const res = await API.put(`/${editId}`, messageData);
        console.log("Update response:", res.data);
        setEditId(null);
      } else {
        console.log("Creating new message");
        const res = await API.post("/", messageData);
        console.log("Create response:", res.data);
      }

      setText("");
      setTags("");
      setCategory("personal");
      setPriority("medium");
      setError("");
      await fetchMessages();
      await fetchStats();
    } catch (err) {
      console.error("Error submitting message:", err);
      setError(err.response?.data?.error || "Failed to save message. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (msg) => {
    setText(msg.text);
    setCategory(msg.category);
    setPriority(msg.priority);
    setTags(msg.tags.join(", "));
    setEditId(msg._id);
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      setError("");
      console.log("Deleting message:", id);
      const res = await API.delete(`/${id}`);
      console.log("Delete response:", res.data);
      await fetchMessages();
      await fetchStats();
    } catch (err) {
      console.error("Error deleting message:", err);
      setError("Failed to delete message");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (msg) => {
    try {
      setLoading(true);
      setError("");
      console.log("Toggling completion for:", msg._id);
      const res = await API.patch(`/${msg._id}/toggle`, {});
      console.log("Toggle response:", res.data);
      await fetchMessages();
      await fetchStats();
    } catch (err) {
      console.error("Error updating message:", err);
      setError("Failed to update message");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditId(null);
    setText("");
    setTags("");
    setCategory("personal");
    setPriority("medium");
    setError("");
  };

  return (
    <div className="app-container">
      <div className="main-wrapper">
        {/* Header with Logo */}
        <div className="header">
          <div className="logo-section">
            <span className="logo-emoji">📝</span>
            <div className="logo-text">
              <h1 className="app-title">NOTES CORNER</h1>
              <p className="app-subtitle">Organize your thoughts & tasks</p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {/* Stats Dashboard */}
        <div className="stats-dashboard">
          <div className="stat-card">
            <span className="stat-emoji">📊</span>
            <div>
              <p className="stat-label">Total</p>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-emoji">✨</span>
            <div>
              <p className="stat-label">Completed</p>
              <p className="stat-value">{stats.completed}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-emoji">⏳</span>
            <div>
              <p className="stat-label">Pending</p>
              <p className="stat-value">{stats.pending}</p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="card">
          {/* Input Section */}
          <div className="input-section">
            <h2 className="section-title">✏️ Add New Notes</h2>
            
            <div className="input-group">
              <input
                type="text"
                placeholder="What's on your mind? 💭"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSubmit()}
                className="main-input"
                disabled={loading}
              />
            </div>

            <div className="form-row">
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
                className="form-select"
                disabled={loading}
              >
                <option value="work">💼 Work</option>
                <option value="personal">👤 Personal</option>
                <option value="ideas">💡 Ideas</option>
                <option value="todo">✅ Todo</option>
                <option value="reminder">🔔 Reminder</option>
              </select>

              <select 
                value={priority} 
                onChange={(e) => setPriority(e.target.value)}
                className="form-select"
                disabled={loading}
              >
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>

            <input
              type="text"
              placeholder="Tags (comma-separated) 🏷️"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="main-input"
              disabled={loading}
            />

            <div className="button-group">
              <button 
                className="primary-btn" 
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "⏳ Saving..." : editId ? "🔄 Update" : "➕ Add My Notes"}
              </button>
              {editId && (
                <button 
                  className="secondary-btn" 
                  onClick={handleCancel}
                  disabled={loading}
                >
                  ❌ Cancel
                </button>
              )}
            </div>
          </div>

          {/* Filter Section */}
          <div className="filter-section">
            <h2 className="section-title">🔍 Search & Filter</h2>
            
            <input
              type="text"
              placeholder="Search my notes... 🔎"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
              disabled={loading}
            />

            <div className="filter-row">
              <select 
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="filter-select"
                disabled={loading}
              >
                <option value="all">📂 All Categories</option>
                <option value="work">💼 Work</option>
                <option value="personal">👤 Personal</option>
                <option value="ideas">💡 Ideas</option>
                <option value="todo">✅ Todo</option>
                <option value="reminder">🔔 Reminder</option>
              </select>

              <select 
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="filter-select"
                disabled={loading}
              >
                <option value="all">📌 All Priorities</option>
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>

              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
                disabled={loading}
              >
                <option value="newest">🕐 Newest</option>
                <option value="oldest">🕑 Oldest</option>
                <option value="priority">⚡ Priority</option>
              </select>
            </div>
          </div>

          {/* Messages List */}
          <div className="messages-section">
            <h2 className="section-title">💬 Notes ({messages.length})</h2>
            
            {messages.length === 0 ? (
              <div className="empty-state">
                <span className="empty-emoji">📭</span>
                <p>No notes yet. Create one to get started! 🚀</p>
              </div>
            ) : (
              <ul className="message-list">
                {messages.map((msg) => (
                  <li 
                    key={msg._id} 
                    className={`message-item ${msg.completed ? 'completed' : ''}`}
                  >
                    <div className="message-header">
                      <input
                        type="checkbox"
                        checked={msg.completed}
                        onChange={() => handleToggleComplete(msg)}
                        className="message-checkbox"
                        disabled={loading}
                      />
                      <div className="message-badges">
                        <span className="badge category-badge">
                          {categoryEmojis[msg.category]} {msg.category}
                        </span>
                        <span className={`badge priority-badge priority-${msg.priority}`}>
                          {priorityEmojis[msg.priority]} {msg.priority}
                        </span>
                      </div>
                    </div>

                    <p className="message-text">{msg.text}</p>

                    {msg.tags && msg.tags.length > 0 && (
                      <div className="tags-section">
                        {msg.tags.map((tag, idx) => (
                          <span key={idx} className="tag">
                            🏷️ {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="message-footer">
                      <span className="message-date">
                        📅 {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(msg)}
                          title="Edit message"
                          disabled={loading}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(msg._id)}
                          title="Delete message"
                          disabled={loading}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageApp;

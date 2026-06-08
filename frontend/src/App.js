import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import { getTodos, createTodo, updateTodo, toggleTodo, deleteTodo, clearCompleted } from './api';

// ─── Priority badge ───────────────────────────────────────────────────────────
function PriorityBadge({ priority }) {
  const labels = { high: '● High', medium: '● Med', low: '● Low' };
  return <span className={`badge badge-${priority}`}>{labels[priority]}</span>;
}

// ─── Todo Item ────────────────────────────────────────────────────────────────
function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [confirming, setConfirming] = useState(false);

  const handleDelete = () => {
    if (confirming) {
      onDelete(todo._id);
    } else {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 2000);
    }
  };

  return (
    <div className={`todo-item ${todo.completed ? 'done' : ''} priority-${todo.priority}`}>
      <button
        className={`checkbox ${todo.completed ? 'checked' : ''}`}
        onClick={() => onToggle(todo._id)}
        aria-label="Toggle complete"
      >
        {todo.completed && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      <div className="todo-body">
        <div className="todo-title">{todo.title}</div>
        {todo.description && <div className="todo-desc">{todo.description}</div>}
        <div className="todo-meta">
          <PriorityBadge priority={todo.priority} />
          {todo.category && <span className="todo-cat">{todo.category}</span>}
          <span className="todo-date">
            {new Date(todo.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      <div className="todo-actions">
        <button className="action-btn edit-btn" onClick={() => onEdit(todo)} aria-label="Edit">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button
          className={`action-btn delete-btn ${confirming ? 'confirming' : ''}`}
          onClick={handleDelete}
          aria-label={confirming ? 'Click again to confirm' : 'Delete'}
          title={confirming ? 'Click again to confirm delete' : 'Delete'}
        >
          {confirming ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 9v4M12 17h.01"/>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3,6 5,6 21,6"/><path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

// ─── Add / Edit Modal ─────────────────────────────────────────────────────────
function TodoModal({ isOpen, onClose, onSave, editTodo }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', category: 'General' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (editTodo) {
      setForm({
        title: editTodo.title || '',
        description: editTodo.description || '',
        priority: editTodo.priority || 'medium',
        category: editTodo.category || 'General',
      });
    } else {
      setForm({ title: '', description: '', priority: 'medium', category: 'General' });
    }
    setError('');
  }, [editTodo, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Title is required'); return; }
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editTodo ? 'Edit Task' : 'New Task'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field">
            <label>Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => { setForm(f => ({ ...f, title: e.target.value })); setError(''); }}
              placeholder="What needs to be done?"
              autoFocus
            />
            {error && <span className="field-error">{error}</span>}
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Add details..."
              rows={3}
            />
          </div>
          <div className="field-row">
            <div className="field">
              <label>Priority</label>
              <select value={form.priority} onChange={(e) => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div className="field">
              <label>Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                placeholder="e.g. Work, Personal"
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">{editTodo ? 'Save Changes' : 'Add Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTodo, setEditTodo] = useState(null);
  const [search, setSearch] = useState('');

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { filter } : {};
      const res = await getTodos(params);
      setTodos(res.data.data);
      setError('');
    } catch (err) {
      setError('Could not connect to server. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  const handleSave = async (form) => {
    try {
      if (editTodo) {
        await updateTodo(editTodo._id, form);
      } else {
        await createTodo(form);
      }
      setModalOpen(false);
      setEditTodo(null);
      fetchTodos();
    } catch (err) {
      alert(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await toggleTodo(id);
      setTodos(prev => prev.map(t => t._id === id ? res.data.data : t));
    } catch (err) {
      alert('Failed to update todo');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTodo(id);
      setTodos(prev => prev.filter(t => t._id !== id));
    } catch (err) {
      alert('Failed to delete todo');
    }
  };

  const handleEdit = (todo) => {
    setEditTodo(todo);
    setModalOpen(true);
  };

  const handleClearCompleted = async () => {
    try {
      await clearCompleted();
      fetchTodos();
    } catch (err) {
      alert('Failed to clear completed');
    }
  };

  const filtered = todos.filter(t =>
    search ? t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase()) : true
  );

  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;
  const progress = todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            </div>
            <div>
              <h1 className="brand-name">TaskFlow</h1>
              <p className="brand-sub">Powered by MongoDB + Express + React</p>
            </div>
          </div>
          <button className="btn-new" onClick={() => { setEditTodo(null); setModalOpen(true); }}>
            <span>+</span> New Task
          </button>
        </div>

        {/* Stats bar */}
        {todos.length > 0 && (
          <div className="stats-bar">
            <div className="stats">
              <span className="stat"><strong>{todos.length}</strong> total</span>
              <span className="stat-dot" />
              <span className="stat"><strong>{activeCount}</strong> active</span>
              <span className="stat-dot" />
              <span className="stat accent"><strong>{completedCount}</strong> done</span>
            </div>
            <div className="progress-wrap">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <span className="progress-label">{progress}%</span>
            </div>
          </div>
        )}
      </header>

      <main className="app-main">
        {/* Controls */}
        <div className="controls">
          <div className="search-wrap">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              className="search"
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="filters">
            {['all', 'active', 'completed'].map(f => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => { setFilter(f); setSearch(''); }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
            </svg>
            {error}
          </div>
        )}

        {/* Todo List */}
        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <span>Loading tasks...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              {search ? '🔍' : filter === 'completed' ? '🎉' : '✦'}
            </div>
            <p className="empty-title">
              {search ? 'No matching tasks' : filter === 'completed' ? 'Nothing completed yet' : 'No tasks yet'}
            </p>
            <p className="empty-sub">
              {search ? 'Try a different search term' : filter === 'all' ? 'Create your first task to get started' : ''}
            </p>
            {!search && filter === 'all' && (
              <button className="btn-primary" onClick={() => { setEditTodo(null); setModalOpen(true); }}>
                + Add your first task
              </button>
            )}
          </div>
        ) : (
          <div className="todo-list">
            {filtered.map(todo => (
              <TodoItem
                key={todo._id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}

        {/* Clear completed */}
        {completedCount > 0 && (
          <div className="list-footer">
            <span className="footer-count">{completedCount} completed task{completedCount !== 1 ? 's' : ''}</span>
            <button className="btn-clear" onClick={handleClearCompleted}>
              Clear completed
            </button>
          </div>
        )}
      </main>

      <TodoModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditTodo(null); }}
        onSave={handleSave}
        editTodo={editTodo}
      />
    </div>
  );
}

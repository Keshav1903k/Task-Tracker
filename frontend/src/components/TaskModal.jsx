import React, { useState, useEffect } from 'react';
import { useTasks } from '../context/TaskContext';

export const TaskModal = ({ isOpen, onClose, taskToEdit }) => {
  const { createTask, updateTask } = useTasks();

  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('personal');
  const [dueDate, setDueDate] = useState('');
  
  // Subtasks State
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Validation States
  const [errors, setErrors] = useState({});

  // Sync state if editing a task
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setStatus(taskToEdit.status || 'pending');
      setPriority(taskToEdit.priority || 'medium');
      setCategory(taskToEdit.category || 'personal');
      
      // Format date for HTML input (YYYY-MM-DD)
      if (taskToEdit.dueDate) {
        const dateObj = new Date(taskToEdit.dueDate);
        const yyyy = dateObj.getFullYear();
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dd = String(dateObj.getDate()).padStart(2, '0');
        setDueDate(`${yyyy}-${mm}-${dd}`);
      } else {
        setDueDate('');
      }

      setSubtasks(taskToEdit.subtasks || []);
    } else {
      // Default creation state
      setTitle('');
      setDescription('');
      setStatus('pending');
      setPriority('medium');
      setCategory('personal');
      setDueDate('');
      setSubtasks([]);
    }
    setErrors({});
  }, [taskToEdit, isOpen]);

  // Handle Escape Key Close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Add subtask locally in form
  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks(prev => [
      ...prev,
      { title: newSubtaskTitle.trim(), isCompleted: false }
    ]);
    setNewSubtaskTitle('');
  };

  // Remove subtask locally in form
  const handleRemoveSubtask = (indexToRemove) => {
    setSubtasks(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Validate form fields
  const validateForm = () => {
    const tempErrors = {};
    if (!title.trim()) {
      tempErrors.title = 'Task title is required';
    } else if (title.trim().length < 3) {
      tempErrors.title = 'Title must be at least 3 characters long';
    } else if (title.trim().length > 100) {
      tempErrors.title = 'Title cannot exceed 100 characters';
    }

    if (!dueDate) {
      tempErrors.dueDate = 'Due date is required';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title,
      description,
      status,
      priority,
      category,
      dueDate: new Date(dueDate).toISOString(),
      subtasks
    };

    let result;
    if (taskToEdit) {
      result = await updateTask(taskToEdit._id, payload);
    } else {
      result = await createTask(payload);
    }

    if (result.success) {
      onClose();
    } else {
      setErrors({ apiError: result.error });
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} id="task-modal-overlay">
      <div 
        className="modal-container" 
        onClick={(e) => e.stopPropagation()} 
        id="task-modal"
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-header">
          <h2 className="modal-title">{taskToEdit ? 'Modify Task' : 'Add New Task'}</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {errors.apiError && (
              <div className="form-error" style={{ padding: '0.5rem', backgroundColor: 'var(--color-danger-light)', borderRadius: '6px' }}>
                {errors.apiError}
              </div>
            )}

            {/* Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-title-input">Task Title *</label>
              <input
                type="text"
                id="task-title-input"
                className="form-input"
                placeholder="e.g. Design Landing Page"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-desc-input">Description</label>
              <textarea
                id="task-desc-input"
                className="form-textarea"
                rows="3"
                placeholder="Describe this task details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Category and Priority Row */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="task-category-select">Category</label>
                <select
                  id="task-category-select"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="work">Work</option>
                  <option value="personal">Personal</option>
                  <option value="shopping">Shopping</option>
                  <option value="ideas">Ideas</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-priority-select">Priority</label>
                <select
                  id="task-priority-select"
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            {/* Due Date & Optional Status Row */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="task-due-input">Due Date *</label>
                <input
                  type="date"
                  id="task-due-input"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                {errors.dueDate && <span className="form-error">{errors.dueDate}</span>}
              </div>

              {taskToEdit ? (
                <div className="form-group">
                  <label className="form-label" htmlFor="task-status-select">Status</label>
                  <select
                    id="task-status-select"
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Initial Status</label>
                  <div className="form-input" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
                    Pending
                  </div>
                </div>
              )}
            </div>

            {/* Checklist subtask constructor */}
            <div className="modal-subtasks-builder">
              <label className="form-label">Subtask Checklist</label>
              <div className="subtask-input-row" style={{ marginTop: '0.4rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Add a checkmark item..."
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                />
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={handleAddSubtask}
                  style={{ padding: '0 1rem' }}
                >
                  Add
                </button>
              </div>

              {/* Local List */}
              <div style={{ maxHeight: '120px', overflowY: 'auto' }}>
                {subtasks.map((sub, index) => (
                  <div key={index} className="added-subtask-item">
                    <span style={{ textDecoration: sub.isCompleted ? 'line-through' : 'none' }}>
                      {sub.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(index)}
                      style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '1.1rem' }}
                      aria-label="Delete subtask"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" id="save-task-btn">
              {taskToEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

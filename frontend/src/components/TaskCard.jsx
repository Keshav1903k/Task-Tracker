import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';

export const TaskCard = ({ task, onEdit }) => {
  const { deleteTask, updateTask } = useTasks();
  const [showSubtasks, setShowSubtasks] = useState(false);

  const { _id, title, description, status, priority, category, dueDate, subtasks } = task;

  // Format Due Date helper
  const getDueDateInfo = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    const timeDiff = due.getTime() - today.getTime();
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    let statusClass = 'future';
    let text = '';

    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const formattedDate = new Date(dueDate).toLocaleDateString(undefined, options);

    if (dayDiff < 0) {
      statusClass = 'overdue';
      text = `Overdue (Due ${formattedDate})`;
    } else if (dayDiff === 0) {
      statusClass = 'today';
      text = 'Due Today';
    } else if (dayDiff === 1) {
      statusClass = 'future';
      text = 'Due Tomorrow';
    } else {
      statusClass = 'future';
      text = `Due ${formattedDate}`;
    }

    return { statusClass, text };
  };

  const { statusClass, text: dueDateText } = getDueDateInfo();

  // Toggle overall status (Completed / Pending)
  const handleStatusToggle = () => {
    const nextStatus = status === 'completed' ? 'pending' : 'completed';
    
    // If completing the task, we can also auto-complete all subtasks
    let updatedSubtasks = subtasks;
    if (nextStatus === 'completed' && subtasks && subtasks.length > 0) {
      updatedSubtasks = subtasks.map(sub => ({ ...sub, isCompleted: true }));
    } else if (nextStatus === 'pending' && subtasks && subtasks.length > 0) {
      // If uncompleting, let's keep subtasks as they are or we can check if they are all completed
      const allCompleted = subtasks.every(s => s.isCompleted);
      if (allCompleted) {
        // If they were all completed, let's uncheck them all, otherwise leave them as is
        updatedSubtasks = subtasks.map(sub => ({ ...sub, isCompleted: false }));
      }
    }

    updateTask(_id, { status: nextStatus, subtasks: updatedSubtasks });
  };

  // Toggle individual subtask completion
  const handleSubtaskToggle = (subtaskId) => {
    const updatedSubtasks = subtasks.map(sub => {
      if (sub._id === subtaskId) {
        return { ...sub, isCompleted: !sub.isCompleted };
      }
      return sub;
    });

    // If all subtasks are now checked, auto-complete the parent task!
    // If some subtask is unchecked and parent task was completed, change parent task status back to 'in-progress'!
    const allCompleted = updatedSubtasks.every(sub => sub.isCompleted);
    let nextStatus = status;

    if (allCompleted && status !== 'completed') {
      nextStatus = 'completed';
    } else if (!allCompleted && status === 'completed') {
      nextStatus = 'in-progress';
    }

    updateTask(_id, { subtasks: updatedSubtasks, status: nextStatus });
  };

  // Calculate metrics
  const completedCount = subtasks ? subtasks.filter(s => s.isCompleted).length : 0;
  const totalCount = subtasks ? subtasks.length : 0;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : (status === 'completed' ? 100 : 0);

  return (
    <article className={`task-card ${category} ${status === 'completed' ? 'completed' : ''}`} id={`task-card-${_id}`}>
      {/* Category, Priority & Action Headers */}
      <div className="task-card-header">
        <div className="task-tags">
          <span className={`tag priority-${priority}`}>{priority}</span>
          <span className="tag category-tag">{category}</span>
        </div>
        
        <div className="task-card-actions">
          {/* Status Dot */}
          <span 
            className={`task-status-dot ${status}`} 
            title={`Status: ${status}`}
            style={{ margin: '0.5rem 0.5rem 0 0' }}
          ></span>

          {/* Edit */}
          <button 
            className="card-action-btn" 
            onClick={() => onEdit(task)}
            title="Edit Task"
            aria-label="Edit task"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>

          {/* Delete */}
          <button 
            className="card-action-btn delete-hover" 
            onClick={() => deleteTask(_id)}
            title="Delete Task"
            aria-label="Delete task"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div>
        <h3 className="task-title">{title}</h3>
        <p className="task-desc" style={{ marginTop: '0.4rem' }}>{description || 'No description provided.'}</p>
      </div>

      {/* Progress & Subtask checklist */}
      {totalCount > 0 && (
        <div className="task-progress-section">
          <div className="progress-info">
            <span>Checklist</span>
            <span>{completedCount}/{totalCount} ({progressPercent}%)</span>
          </div>
          <div className="progress-track">
            <div 
              className="progress-bar" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          {/* Toggle Checklist View */}
          <button 
            className="subtasks-toggle"
            onClick={() => setShowSubtasks(!showSubtasks)}
          >
            <svg 
              width="10" 
              height="10" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="3" 
              style={{ transform: showSubtasks ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            {showSubtasks ? 'Hide items' : 'View checklist'}
          </button>

          {/* Checklist items list */}
          {showSubtasks && (
            <div className="checklist-items">
              {subtasks.map(sub => (
                <label 
                  key={sub._id} 
                  className={`checklist-item ${sub.isCompleted ? 'checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    className="checklist-checkbox"
                    checked={sub.isCompleted}
                    onChange={() => handleSubtaskToggle(sub._id)}
                  />
                  <span>{sub.title}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer - Due Date and Complete switch */}
      <div className="task-footer">
        <div className={`task-due-date ${status === 'completed' ? 'future' : statusClass}`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{status === 'completed' ? 'Completed' : dueDateText}</span>
        </div>

        <button 
          className="complete-toggle-btn"
          onClick={handleStatusToggle}
          id={`btn-complete-${_id}`}
        >
          {status === 'completed' ? 'Mark Incomplete' : 'Complete'}
        </button>
      </div>
    </article>
  );
};

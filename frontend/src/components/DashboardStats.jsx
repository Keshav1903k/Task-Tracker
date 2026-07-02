import React from 'react';
import { useTasks } from '../context/TaskContext';

export const DashboardStats = () => {
  const { tasks } = useTasks();

  // Metrics Calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
  
  // Calculate Overdue Tasks (uncompleted tasks with due date in the past, ignoring time details)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const overdueTasks = tasks.filter(t => {
    if (t.status === 'completed') return false;
    const dueDate = new Date(t.dueDate);
    return dueDate < todayStart;
  }).length;

  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="stats-grid" id="stats-dashboard">
      {/* Total Tasks Card */}
      <div className="stats-card" id="stat-total">
        <div 
          className="stats-icon-wrapper" 
          style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </div>
        <div className="stats-info">
          <span className="stats-value">{totalTasks}</span>
          <span className="stats-label">Total Tasks</span>
        </div>
      </div>

      {/* Completed Tasks Card */}
      <div className="stats-card" id="stat-completed">
        <div 
          className="stats-icon-wrapper" 
          style={{ backgroundColor: 'var(--color-success-light)', color: 'var(--color-success)' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <div className="stats-info">
          <span className="stats-value">{completedTasks} <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>({completionPercentage}%)</span></span>
          <span className="stats-label">Completed</span>
        </div>
      </div>

      {/* In Progress Tasks Card */}
      <div className="stats-card" id="stat-progress">
        <div 
          className="stats-icon-wrapper" 
          style={{ backgroundColor: 'var(--color-info-light)', color: 'var(--color-info)' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        </div>
        <div className="stats-info">
          <span className="stats-value">{inProgressTasks}</span>
          <span className="stats-label">In Progress</span>
        </div>
      </div>

      {/* Overdue Tasks Card */}
      <div className="stats-card" id="stat-overdue">
        <div 
          className="stats-icon-wrapper" 
          style={{ 
            backgroundColor: overdueTasks > 0 ? 'var(--color-danger-light)' : 'var(--bg-tertiary)', 
            color: overdueTasks > 0 ? 'var(--color-danger)' : 'var(--text-muted)' 
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div className="stats-info">
          <span className="stats-value" style={{ color: overdueTasks > 0 ? 'var(--color-danger)' : 'inherit' }}>{overdueTasks}</span>
          <span className="stats-label">Overdue Tasks</span>
        </div>
      </div>
    </div>
  );
};

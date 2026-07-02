import React, { useState } from 'react';
import { TaskProvider, useTasks } from './context/TaskContext';
import { Sidebar } from './components/Sidebar';
import { DashboardStats } from './components/DashboardStats';
import { TaskCard } from './components/TaskCard';
import { TaskModal } from './components/TaskModal';
import { Toast } from './components/Toast';

const DashboardContent = () => {
  const { tasks, loading, dbType, theme, toggleTheme } = useTasks();

  // Navigation and Filter States
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'in-progress' | 'completed'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('dueDate'); // 'dueDate' | 'priority' | 'createdAt'

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  // Modal actions
  const handleOpenAddModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  // Filter & Sort Logic
  const getFilteredAndSortedTasks = () => {
    let result = [...tasks];

    // 1. Category Filter
    if (selectedCategory !== 'all') {
      result = result.filter(task => task.category === selectedCategory);
    }

    // 2. Status Filter
    if (statusFilter !== 'all') {
      result = result.filter(task => task.status === statusFilter);
    }

    // 3. Search Query Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        task =>
          task.title.toLowerCase().includes(query) ||
          (task.description && task.description.toLowerCase().includes(query))
      );
    }

    // 4. Sorting
    result.sort((a, b) => {
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === 'createdAt') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortBy === 'priority') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        const weightA = priorityWeight[a.priority] || 0;
        const weightB = priorityWeight[b.priority] || 0;
        return weightB - weightA; // High priority first
      }
      return 0;
    });

    return result;
  };

  const displayedTasks = getFilteredAndSortedTasks();

  // Helper to format category titles
  const getHeaderTitle = () => {
    if (selectedCategory === 'all') return 'All Workspace Tasks';
    return `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Tasks`;
  };

  return (
    <div className="app-container" id="app-root-container">
      {/* Sidebar Panel */}
      <Sidebar selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />

      {/* Main Workspace */}
      <main className="main-content">
        {/* Top Header */}
        <header className="dashboard-header" id="dashboard-header-panel">
          <div className="header-title-section">
            <h1 className="header-title">{getHeaderTitle()}</h1>
            
            {/* Live Database Connectivity Pill */}
            <div 
              className={`db-status-pill ${dbType === 'mongodb' ? 'connected' : 'fallback'}`}
              id="database-status-pill"
              title={dbType === 'mongodb' ? 'MERN App connected to live MongoDB' : 'No MongoDB connection detected. Running in Demo Mode with local JSON database.'}
            >
              <span className="db-dot"></span>
              <span>{dbType === 'mongodb' ? 'MongoDB Connected' : 'Demo Mode (JSON Fallback)'}</span>
            </div>
          </div>

          <div className="header-actions">
            {/* Search Input */}
            <div className="search-container">
              <span className="search-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                className="search-input"
                placeholder="Search title/desc..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                id="search-tasks-field"
              />
            </div>

            {/* Dark / Light Toggle */}
            <button 
              className="theme-toggle" 
              onClick={toggleTheme} 
              id="theme-toggle-button"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.07" x2="5.64" y2="17.66" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            {/* "+ New Task" Action */}
            <button 
              className="btn btn-primary" 
              onClick={handleOpenAddModal}
              id="add-new-task-button"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>New Task</span>
            </button>
          </div>
        </header>

        {/* Dashboard Analytics Panel */}
        <DashboardStats />

        {/* Filters & Sorting Subheader */}
        <section className="filter-subheader" id="filter-sorting-subheader">
          <div className="filter-tabs">
            {['all', 'pending', 'in-progress', 'completed'].map(status => (
              <button
                key={status}
                className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
                id={`filter-tab-${status}`}
              >
                {status === 'all' ? 'All Status' : status.replace('-', ' ')}
              </button>
            ))}
          </div>

          <div className="sort-select-wrapper">
            <span>Sort by:</span>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              id="sort-tasks-select"
            >
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="createdAt">Date Created</option>
            </select>
          </div>
        </section>

        {/* Tasks grid */}
        {loading ? (
          <div className="no-tasks-state" style={{ borderStyle: 'solid' }}>
            <div className="no-tasks-icon">⏳</div>
            <div className="no-tasks-title">Synchronizing Tasks...</div>
            <p>Fetching active tasks from REST API endpoints.</p>
          </div>
        ) : displayedTasks.length > 0 ? (
          <div className="tasks-grid" id="tasks-cards-grid">
            {displayedTasks.map(task => (
              <TaskCard 
                key={task._id} 
                task={task} 
                onEdit={handleOpenEditModal} 
              />
            ))}
          </div>
        ) : (
          <div className="no-tasks-state" id="empty-tasks-view">
            <div className="no-tasks-icon">✨</div>
            <div className="no-tasks-title">No tasks found</div>
            <p>No tasks match your filter, search, or status selection.</p>
            <button 
              className="btn btn-secondary" 
              onClick={handleOpenAddModal}
              style={{ marginTop: '1.25rem' }}
            >
              Create One Now
            </button>
          </div>
        )}
      </main>

      {/* Forms & Dialog Window Overlay */}
      <TaskModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        taskToEdit={taskToEdit} 
      />

      {/* Notifications Popups Stack Overlay */}
      <Toast />
    </div>
  );
};

function App() {
  return (
    <TaskProvider>
      <DashboardContent />
    </TaskProvider>
  );
}

export default App;

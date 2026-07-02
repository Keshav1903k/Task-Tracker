import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';

const TaskContext = createContext();

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api/tasks' : '/api/tasks');

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dbType, setDbType] = useState('json-fallback'); // 'mongodb' | 'json-fallback'
  
  // Theme State
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('velo-theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Toasts State
  const [toasts, setToasts] = useState([]);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('velo-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Toast Helpers
  const addToast = useCallback((title, message, type = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, title, message, type }]);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  // Update DB Type from response headers
  const handleDbHeader = (headers) => {
    const dbTypeHeader = headers.get('X-Database-Type');
    if (dbTypeHeader) {
      setDbType(dbTypeHeader);
    }
  };

  // Fetch Tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_BASE);
      handleDbHeader(res.headers);

      if (!res.ok) {
        throw new Error(`Server returned error: ${res.status}`);
      }

      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error('Fetch tasks error:', err);
      setError('Failed to fetch tasks. Please verify backend is running.');
      addToast('Connection Error', 'Could not sync with the database server.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  // Initial Fetch
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Create Task
  const createTask = async (taskData) => {
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });
      handleDbHeader(res.headers);

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to create task');
      }

      setTasks(prev => [data, ...prev]);
      addToast('Task Created', `"${data.title}" was added successfully.`, 'success');
      return { success: true, data };
    } catch (err) {
      console.error('Create task error:', err);
      addToast('Creation Failed', err.message || 'Error occurred.', 'error');
      return { success: false, error: err.message };
    }
  };

  // Update Task
  const updateTask = async (id, updatedFields) => {
    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedFields),
      });
      handleDbHeader(res.headers);

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to update task');
      }

      setTasks(prev => prev.map(task => (task._id === id ? data : task)));
      
      // Determine what was updated to show a tailored message
      if (updatedFields.status === 'completed') {
        addToast('Task Completed! 🎉', `"${data.title}" has been marked complete.`, 'success');
      } else if (updatedFields.status) {
        addToast('Status Updated', `"${data.title}" is now ${updatedFields.status}.`, 'info');
      } else {
        addToast('Task Updated', `"${data.title}" was successfully updated.`, 'success');
      }
      return { success: true, data };
    } catch (err) {
      console.error('Update task error:', err);
      addToast('Update Failed', err.message || 'Error occurred.', 'error');
      return { success: false, error: err.message };
    }
  };

  // Delete Task
  const deleteTask = async (id) => {
    const taskToDelete = tasks.find(t => t._id === id);
    const title = taskToDelete ? taskToDelete.title : 'Task';

    try {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
      });
      handleDbHeader(res.headers);

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Failed to delete task');
      }

      setTasks(prev => prev.filter(task => task._id !== id));
      addToast('Task Deleted', `"${title}" has been removed.`, 'warning');
      return { success: true };
    } catch (err) {
      console.error('Delete task error:', err);
      addToast('Deletion Failed', err.message || 'Error occurred.', 'error');
      return { success: false, error: err.message };
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        dbType,
        theme,
        toggleTheme,
        toasts,
        addToast,
        removeToast,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};

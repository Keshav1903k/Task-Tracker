import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import os from 'os';

const DATA_DIR = process.env.VERCEL 
  ? path.join(os.tmpdir(), 'data') 
  : path.resolve('data');
const FILE_PATH = path.join(DATA_DIR, 'tasks_fallback.json');

// Ensure database directory and file exist
const initLocalDB = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(FILE_PATH)) {
    // Seed some mock tasks for demo purposes
    const mockTasks = [
      {
        _id: 'mock-task-1',
        title: 'Design Dashboard Layout',
        description: 'Create the responsive dashboard wireframes and establish the glassmorphism CSS styling palette.',
        status: 'in-progress',
        priority: 'high',
        category: 'work',
        dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        subtasks: [
          { _id: 'sub-1', title: 'Define HSL CSS variables', isCompleted: true },
          { _id: 'sub-2', title: 'Create glassmorphic grid template', isCompleted: false },
          { _id: 'sub-3', title: 'Test responsive drawer transition', isCompleted: false }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'mock-task-2',
        title: 'Integrate Express API',
        description: 'Connect React Context with Node.js Express endpoints. Test CRUD and due date warning logic.',
        status: 'pending',
        priority: 'medium',
        category: 'ideas',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
        subtasks: [
          { _id: 'sub-4', title: 'Write controller endpoints', isCompleted: false },
          { _id: 'sub-5', title: 'Set up Axios/Fetch handlers in frontend', isCompleted: false }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'mock-task-3',
        title: 'Replenish Groceries',
        description: 'Purchase organic fruits, dairy items, and check for coffee beans.',
        status: 'completed',
        priority: 'low',
        category: 'shopping',
        dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
        subtasks: [
          { _id: 'sub-6', title: 'Almond milk & eggs', isCompleted: true },
          { _id: 'sub-7', title: 'Dark roast coffee beans', isCompleted: true }
        ],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    fs.writeFileSync(FILE_PATH, JSON.stringify(mockTasks, null, 2), 'utf-8');
  }
};

const readTasks = () => {
  initLocalDB();
  try {
    const data = fs.readFileSync(FILE_PATH, 'utf-8');
    const tasks = JSON.parse(data);
    // Add progress virtual property before returning
    return tasks.map(task => {
      let progress = 0;
      if (task.subtasks && task.subtasks.length > 0) {
        const completed = task.subtasks.filter(s => s.isCompleted).length;
        progress = Math.round((completed / task.subtasks.length) * 100);
      } else {
        progress = task.status === 'completed' ? 100 : 0;
      }
      return { ...task, progress };
    });
  } catch (error) {
    console.error('Error reading fallback JSON database:', error);
    return [];
  }
};

const writeTasks = (tasks) => {
  initLocalDB();
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing fallback JSON database:', error);
    return false;
  }
};

// Validations
const validateTask = (data) => {
  const errors = [];
  if (!data.title || typeof data.title !== 'string' || data.title.trim().length < 3) {
    errors.push('Task title must be at least 3 characters long');
  }
  if (!data.dueDate) {
    errors.push('Due date is required');
  }
  const allowedPriorities = ['low', 'medium', 'high'];
  if (data.priority && !allowedPriorities.includes(data.priority)) {
    errors.push(`Priority must be one of: ${allowedPriorities.join(', ')}`);
  }
  const allowedStatuses = ['pending', 'in-progress', 'completed'];
  if (data.status && !allowedStatuses.includes(data.status)) {
    errors.push(`Status must be one of: ${allowedStatuses.join(', ')}`);
  }
  const allowedCategories = ['work', 'personal', 'shopping', 'ideas', 'urgent'];
  if (data.category && !allowedCategories.includes(data.category)) {
    errors.push(`Category must be one of: ${allowedCategories.join(', ')}`);
  }
  return errors;
};

export const localDbService = {
  getAll: () => {
    return readTasks();
  },

  getById: (id) => {
    const tasks = readTasks();
    return tasks.find(t => t._id === id) || null;
  },

  create: (data) => {
    const errors = validateTask(data);
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }

    const tasks = readTasks();
    const newTask = {
      _id: `local-${crypto.randomUUID()}`,
      title: data.title.trim(),
      description: (data.description || '').trim(),
      status: data.status || 'pending',
      priority: data.priority || 'medium',
      category: data.category || 'personal',
      dueDate: new Date(data.dueDate).toISOString(),
      subtasks: (data.subtasks || []).map(sub => ({
        _id: `sub-${crypto.randomUUID()}`,
        title: sub.title.trim(),
        isCompleted: !!sub.isCompleted
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tasks.push(newTask);
    writeTasks(tasks);
    
    // Add progress virtual
    const completed = newTask.subtasks.filter(s => s.isCompleted).length;
    const progress = newTask.subtasks.length > 0 ? Math.round((completed / newTask.subtasks.length) * 100) : (newTask.status === 'completed' ? 100 : 0);
    return { ...newTask, progress };
  },

  update: (id, data) => {
    const tasks = readTasks();
    const index = tasks.findIndex(t => t._id === id);
    if (index === -1) {
      return null;
    }

    const originalTask = tasks[index];
    const errors = validateTask({ ...originalTask, ...data });
    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }

    // Process subtasks
    let subtasks = originalTask.subtasks;
    if (data.subtasks) {
      subtasks = data.subtasks.map(sub => {
        const existingSub = originalTask.subtasks.find(s => s._id === sub._id);
        return {
          _id: sub._id || `sub-${crypto.randomUUID()}`,
          title: sub.title.trim(),
          isCompleted: !!sub.isCompleted
        };
      });
    }

    const updatedTask = {
      ...originalTask,
      title: data.title !== undefined ? data.title.trim() : originalTask.title,
      description: data.description !== undefined ? data.description.trim() : originalTask.description,
      status: data.status !== undefined ? data.status : originalTask.status,
      priority: data.priority !== undefined ? data.priority : originalTask.priority,
      category: data.category !== undefined ? data.category : originalTask.category,
      dueDate: data.dueDate !== undefined ? new Date(data.dueDate).toISOString() : originalTask.dueDate,
      subtasks,
      updatedAt: new Date().toISOString()
    };

    tasks[index] = updatedTask;
    writeTasks(tasks);

    // Calc progress virtual
    const completed = updatedTask.subtasks.filter(s => s.isCompleted).length;
    const progress = updatedTask.subtasks.length > 0 ? Math.round((completed / updatedTask.subtasks.length) * 100) : (updatedTask.status === 'completed' ? 100 : 0);
    return { ...updatedTask, progress };
  },

  delete: (id) => {
    const tasks = readTasks();
    const index = tasks.findIndex(t => t._id === id);
    if (index === -1) {
      return null;
    }
    const deletedTask = tasks[index];
    const updatedTasks = tasks.filter(t => t._id !== id);
    writeTasks(updatedTasks);
    return deletedTask;
  }
};

import Task from '../models/Task.js';
import { getDBStatus } from '../config/db.js';
import { localDbService } from '../services/localDbService.js';

// Helper to set DB status response headers
const setDbHeaders = (res) => {
  const isConnected = getDBStatus();
  res.setHeader('X-Database-Type', isConnected ? 'mongodb' : 'json-fallback');
};

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Public
export const getTasks = async (req, res) => {
  setDbHeaders(res);
  try {
    if (getDBStatus()) {
      const tasks = await Task.find({}).sort({ createdAt: -1 });
      return res.status(200).json(tasks);
    } else {
      const tasks = localDbService.getAll();
      return res.status(200).json(tasks);
    }
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({ message: 'Error retrieving tasks', error: error.message });
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Public
export const getTaskById = async (req, res) => {
  setDbHeaders(res);
  const { id } = req.params;
  try {
    if (getDBStatus()) {
      // Validate MongoDB ID format before querying
      if (!id.match(/^[0-9a-fA-F]{24}$/) && !id.startsWith('local-')) {
        return res.status(400).json({ message: 'Invalid Task ID format' });
      }
      const task = await Task.findById(id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }
      return res.status(200).json(task);
    } else {
      const task = localDbService.getById(id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found (fallback db)' });
      }
      return res.status(200).json(task);
    }
  } catch (error) {
    console.error('Error fetching task:', error);
    return res.status(500).json({ message: 'Error retrieving task', error: error.message });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Public
export const createTask = async (req, res) => {
  setDbHeaders(res);
  const { title, description, status, priority, category, dueDate, subtasks } = req.body;
  
  // Real-time server-side validation
  if (!title || title.trim().length < 3) {
    return res.status(400).json({ message: 'Task title must be at least 3 characters long' });
  }
  if (!dueDate) {
    return res.status(400).json({ message: 'Due date is required' });
  }

  try {
    if (getDBStatus()) {
      const newTask = new Task({
        title,
        description,
        status,
        priority,
        category,
        dueDate,
        subtasks
      });
      const savedTask = await newTask.save();
      return res.status(201).json(savedTask);
    } else {
      const savedTask = localDbService.create(req.body);
      return res.status(201).json(savedTask);
    }
  } catch (error) {
    console.error('Error creating task:', error);
    return res.status(400).json({ message: 'Validation failed', error: error.message });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Public
export const updateTask = async (req, res) => {
  setDbHeaders(res);
  const { id } = req.params;
  
  try {
    if (getDBStatus()) {
      if (!id.match(/^[0-9a-fA-F]{24}$/) && !id.startsWith('local-')) {
        // If ID is local, and we are connected to DB, we can transparently migrate it or return 400
        return res.status(400).json({ message: 'Invalid MongoDB Task ID' });
      }

      // Check if subtasks are passed and map them properly for Mongo
      const task = await Task.findById(id);
      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Update fields
      const fieldsToUpdate = ['title', 'description', 'status', 'priority', 'category', 'dueDate', 'subtasks'];
      fieldsToUpdate.forEach(field => {
        if (req.body[field] !== undefined) {
          task[field] = req.body[field];
        }
      });

      const updatedTask = await task.save();
      return res.status(200).json(updatedTask);
    } else {
      const updatedTask = localDbService.update(id, req.body);
      if (!updatedTask) {
        return res.status(404).json({ message: 'Task not found (fallback db)' });
      }
      return res.status(200).json(updatedTask);
    }
  } catch (error) {
    console.error('Error updating task:', error);
    return res.status(400).json({ message: 'Update failed', error: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Public
export const deleteTask = async (req, res) => {
  setDbHeaders(res);
  const { id } = req.params;

  try {
    if (getDBStatus()) {
      if (!id.match(/^[0-9a-fA-F]{24}$/) && !id.startsWith('local-')) {
        return res.status(400).json({ message: 'Invalid MongoDB Task ID' });
      }
      const deletedTask = await Task.findByIdAndDelete(id);
      if (!deletedTask) {
        return res.status(404).json({ message: 'Task not found' });
      }
      return res.status(200).json({ message: 'Task deleted successfully', id });
    } else {
      const deletedTask = localDbService.delete(id);
      if (!deletedTask) {
        return res.status(404).json({ message: 'Task not found (fallback db)' });
      }
      return res.status(200).json({ message: 'Task deleted successfully (fallback db)', id });
    }
  } catch (error) {
    console.error('Error deleting task:', error);
    return res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};

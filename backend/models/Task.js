import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Subtask title is required'],
    trim: true,
    minlength: [1, 'Subtask title cannot be empty']
  },
  isCompleted: {
    type: Boolean,
    default: false
  }
});

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Task title must be at least 3 characters long'],
      maxlength: [100, 'Task title cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'in-progress', 'completed'],
        message: '{VALUE} is not a valid status'
      },
      default: 'pending'
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid priority'
      },
      default: 'medium'
    },
    category: {
      type: String,
      enum: {
        values: ['work', 'personal', 'shopping', 'ideas', 'urgent'],
        message: '{VALUE} is not a valid category'
      },
      default: 'personal'
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required']
    },
    subtasks: [subtaskSchema]
  },
  {
    timestamps: true
  }
);

// Virtual property to calculate progress percentage
taskSchema.virtual('progress').get(function () {
  if (!this.subtasks || this.subtasks.length === 0) {
    return this.status === 'completed' ? 100 : 0;
  }
  const completedCount = this.subtasks.filter(sub => sub.isCompleted).length;
  return Math.round((completedCount / this.subtasks.length) * 100);
});

// Configure schema to include virtuals in JSON response
taskSchema.set('toJSON', { virtuals: true });
taskSchema.set('toObject', { virtuals: true });

const Task = mongoose.model('Task', taskSchema);

export default Task;

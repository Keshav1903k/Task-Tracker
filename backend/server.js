import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import taskRoutes from './routes/taskRoutes.js';

// Load Environment Variables
dotenv.config();

const app = express();

// Middlewares
app.use(cors({
  origin: true,
  credentials: true,
  exposedHeaders: ['X-Database-Type']
}));
app.use(express.json());
app.use(morgan('dev'));

// Database Connection
connectDB();

// API Routes
app.use('/api/tasks', taskRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Task Tracker MERN REST API',
    status: 'online',
    githubStatus: 'Not Configured',
    database: process.env.MONGODB_URI ? 'MongoDB Configured' : 'JSON Fallback (Demo Mode)'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong on the server',
    error: process.env.NODE_ENV === 'production' ? {} : err.message
  });
});

// Server Listening
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running in dev mode on port ${PORT}`);
    console.log(`👉 API Endpoint: http://localhost:${PORT}/api/tasks`);
  });
}

export default app;

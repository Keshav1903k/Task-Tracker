import mongoose from 'mongoose';

let isConnected = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    console.warn('⚠️  MONGODB_URI is not defined in the environment variables.');
    console.warn('👉 The backend will operate in "Demo Mode" using a local JSON-file fallback storage.');
    isConnected = false;
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
    });
    console.log(`🔌 MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
    return true;
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.warn('👉 Falling back to "Demo Mode" with local JSON-file storage.');
    isConnected = false;
    return false;
  }
};

export const getDBStatus = () => isConnected;

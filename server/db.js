import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let isConnected = false;

export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.log('⚠️ No MONGODB_URI found in environment variables. Falling back to local JSON database storage.');
    isConnected = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
    return true;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log('⚠️ Connection failed. Falling back to local JSON database storage.');
    isConnected = false;
    return false;
  }
}

export function isMongoDBActive() {
  return isConnected && mongoose.connection.readyState === 1;
}


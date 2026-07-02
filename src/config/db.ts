import mongoose from 'mongoose';

// Connect to MongoDB Atlas
export const connectDB = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGO_URI as string);
  console.log('MongoDB connected');
};
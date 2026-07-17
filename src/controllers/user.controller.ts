import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import User from '../models/User';
import cloudinary from '../config/cloudinary';
import Comment from '../models/Comment';

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await User.findById(req.user?.userId).select('-password');
  if (!user) { res.status(404).json({ message: 'User not found' }); return; }
  res.json(user);
};

export const updateMe = async (req: AuthRequest, res: Response): Promise<void> => {
  const updated = await User.findByIdAndUpdate(req.user?.userId, req.body, { new: true }).select('-password');
  res.json(updated);
};

export const uploadProfilePicture = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) { res.status(400).json({ message: 'No file provided' }); return; }
  // Upload buffer to Cloudinary
  const result = await cloudinary.uploader.upload_stream({ folder: 'critaceous/profiles' }, async (err, data) => {
    if (err || !data) { res.status(500).json({ message: 'Upload failed' }); return; }
    await User.findByIdAndUpdate(req.user?.userId, { profilePicture: data.secure_url });
    res.json({ url: data.secure_url });
  });
  result.end(req.file.buffer);
};

export const switchRole = async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await User.findById(req.user?.userId);
  if (!user) { res.status(404).json({ message: 'User not found' }); return; }
  // Toggle between user and critic
  user.role = user.role === 'critic' ? 'user' : 'critic';
  await user.save();
  res.json({ role: user.role });
};

// Admin only
export const getAllUsers = async (_req: AuthRequest, res: Response): Promise<void> => {
  const users = await User.find().select('-password');
  res.json(users);
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
};

export const deleteMe = async (req: AuthRequest, res: Response): Promise<void> => {
  // Delete all user comments before deleting account
  await Comment.deleteMany({ user: req.user?.userId });
  await User.findByIdAndDelete(req.user?.userId);
  res.json({ message: 'Account deleted' });
};

export const getPublicProfile = async (req: Request, res: Response): Promise<void> => {
  // Only expose public fields
  const user = await User.findById(req.params.id).select('name role profilePicture');
  if (!user) { res.status(404).json({ message: 'User not found' }); return; }
  res.json(user);
};
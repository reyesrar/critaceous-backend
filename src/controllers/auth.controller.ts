import { Request, Response } from 'express';
import User from '../models/User';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateToken } from '../utils/jwt';

export const register = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) { res.status(400).json({ message: 'Email already in use' }); return; }
  const hashed = await hashPassword(password);
  const user = await User.create({ name, email, password: hashed });
  const token = generateToken(user.id, user.role);
  res.status(201).json({ token, user: { id: user.id, name: user.name, role: user.role } });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await comparePassword(password, user.password))) {
    res.status(401).json({ message: 'Invalid credentials' }); return;
  }
  const token = generateToken(user.id, user.role);
  res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
};
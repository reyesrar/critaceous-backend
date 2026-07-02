import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET as string;

// Generate access token for authenticated user
export const generateToken = (userId: string, role: string): string =>
  jwt.sign({ userId, role }, SECRET, { expiresIn: '7d' });

export const verifyToken = (token: string) =>
  jwt.verify(token, SECRET);
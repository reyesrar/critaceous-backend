import jwt from 'jsonwebtoken';

// Read secret at call time to ensure dotenv is already loaded
export const generateToken = (userId: string, role: string): string =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET as string, { expiresIn: '7d' });

export const verifyToken = (token: string) =>
  jwt.verify(token, process.env.JWT_SECRET as string);
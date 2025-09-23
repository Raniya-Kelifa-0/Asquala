import { NextApiRequest } from 'next';
import jwt from 'jsonwebtoken';
import pool from '@/lib/db';

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key';

export const authenticate = async (req: Request) => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) {
    return null;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return null;
  }

  try {
    const decoded: any = jwt.verify(token, SECRET_KEY);
    const userId = decoded.userId;

    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);

    if (rows.length === 0) {
      return null;
    }

    return rows[0];
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
};

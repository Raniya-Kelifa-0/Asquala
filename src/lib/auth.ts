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
    
    // Make user identification more robust by checking multiple possible identifiers in the token
    const userId = decoded.userId || decoded.id;
    const username = decoded.username || decoded.email;

    let query;
    let queryParams;

    if (userId) {
      query = 'SELECT * FROM users WHERE id = $1';
      queryParams = [userId];
    } else if (username) {
      // Use email or username column depending on your database schema
      query = 'SELECT * FROM users WHERE email = $1 OR name = $1';
      queryParams = [username];
    } else {
      // If no identifier is found in the token, authentication fails.
      return null;
    }

    const { rows } = await pool.query(query, queryParams);

    if (rows.length === 0) {
      return null;
    }

    return rows[0];
  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
};

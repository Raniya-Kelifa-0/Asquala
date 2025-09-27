
import jwt from 'jsonwebtoken';
import pool from '@/lib/db';

const SECRET_KEY = process.env.JWT_SECRET || 'your-default-secret';

export const authenticate = async (req: Request) => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) {
    console.error("Authentication failed: Missing authorization header.");
    return null;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    console.error("Authentication failed: Token missing from header.");
    return null;
  }
  
  if (!SECRET_KEY) {
    console.error("Authentication failed: JWT_SECRET environment variable is not set.");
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
      query = 'SELECT * FROM users WHERE username = $1 OR email = $1';
      queryParams = [username];
    } else {
      // If no identifier is found in the token, authentication fails.
      console.error("Authentication failed: No valid identifier (userId, username, email) in token.");
      return null;
    }

    const { rows } = await pool.query(query, queryParams);

    if (rows.length === 0) {
      console.error("Authentication failed: User from token not found in database.");
      return null;
    }

    return rows[0];
  } catch (error) {
    console.error('Authentication error: Invalid token.', error);
    return null;
  }
};

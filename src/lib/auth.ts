
import jwt from 'jsonwebtoken';
import pool from '@/lib/db';

const SECRET_KEY = process.env.JWT_SECRET;

export const authenticate = async (req: Request): Promise<{ user: any | null, error: string | null }> => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) {
    return { user: null, error: "Authentication failed: Missing authorization header." };
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return { user: null, error: "Authentication failed: Token missing from header." };
  }

  // Log the token for debugging
  console.log("Received token:", token);
  
  if (!SECRET_KEY) {
    console.error("Authentication failed: JWT_SECRET environment variable is not set.");
    return { user: null, error: "Internal server configuration error: JWT secret not set."};
  }

  try {
    const decoded: any = jwt.verify(token, SECRET_KEY);
    
    const userId = decoded.userId || decoded.id;
    const username = decoded.username || decoded.email;

    let query;
    let queryParams;

    if (userId) {
      query = 'SELECT * FROM users WHERE id = $1';
      queryParams = [userId];
    } else if (username) {
      query = 'SELECT * FROM users WHERE username = $1 OR email = $1';
      queryParams = [username];
    } else {
      return { user: null, error: "Authentication failed: No valid identifier (userId, username, or email) in token." };
    }

    const { rows } = await pool.query(query, queryParams);

    if (rows.length === 0) {
        const errorMsg = `Authentication failed: User from token not found in database. Identifier: ${userId || username}`;
        console.error(errorMsg);
        return { user: null, error: errorMsg };
    }

    const user = rows[0];
    delete user.password; // Never send the password hash to the client

    return { user, error: null };

  } catch (error) {
    console.error('Authentication error: Invalid token.', error);
    return { user: null, error: 'Authentication error: Invalid or expired token.' };
  }
};

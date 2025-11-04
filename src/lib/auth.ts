
'use server';

import type { User } from '@/lib/types';
import { users } from '@/lib/data';
import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET || 'your-super-secret-key-that-is-long-enough';

// This function is for server-side auth validation.
// In a static app, we primarily rely on client-side session checks.
export const authenticate = async (req: Request): Promise<{ user: User | null; error?: string }> => {
  'use server';
  const authHeader = req.headers.get('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { user: null, error: 'Authorization header is missing or malformed.' };
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, SECRET_KEY) as any;
    const userId = decoded.userId || decoded.id;

    const user = users.find(u => u.id === userId);

    if (!user) {
      return { user: null, error: 'User not found.' };
    }
    
    // Omit sensitive data if necessary, though mock data has no password
    const { ...userWithoutPassword } = user;

    return { user: userWithoutPassword };
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return { user: null, error: `Invalid token: ${error.message}` };
    }
    return { user: null, error: 'An unknown error occurred during authentication.' };
  }
};

// Client-side utility to get user from token.
// This replaces the need for a /api/auth/session endpoint.
export const getSessionUser = (): { user: User | null; error?: string } => {
    'use client';
    if (typeof window === 'undefined') {
        return { user: null, error: 'Cannot get session on server.' };
    }

    const token = localStorage.getItem('authToken');
    if (!token) {
        return { user: null, error: 'No token found.' };
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY) as any;
        const userId = decoded.userId || decoded.id;

        const user = users.find(u => u.id === userId);

        if (!user) {
            return { user: null, error: 'User not found for this token.' };
        }

        const { ...userWithoutPassword } = user;
        return { user: userWithoutPassword };

    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return { user: null, error: `Invalid token: ${error.message}` };
        }
        return { user: null, error: 'An unknown error occurred during token verification.' };
    }
}

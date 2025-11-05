
'use client';

import type { User } from '@/lib/types';
import { users } from '@/lib/data';
import * as jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET || 'your-super-secret-key-that-is-long-enough';

// Client-side utility to get user from token.
// This replaces the need for a /api/auth/session endpoint.
export const getSessionUser = (): { user: User | null; error?: string } => {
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
            // Clear corrupted token
            localStorage.removeItem('authToken');
            return { user: null, error: `Invalid token: ${error.message}` };
        }
        return { user: null, error: 'An unknown error occurred during token verification.' };
    }
}

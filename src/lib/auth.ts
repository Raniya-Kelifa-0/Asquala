
'use client';

import type { User } from '@/lib/types';
import { users } from '@/lib/data';

// Client-side utility to get user from local storage.
// This replaces the need for a complex token in a static demo.
export const getSessionUser = (): { user: User | null; error?: string } => {
    if (typeof window === 'undefined') {
        return { user: null, error: 'Cannot get session on server.' };
    }

    const userId = localStorage.getItem('authToken'); // It's just the userId now
    if (!userId) {
        return { user: null, error: 'No user session found.' };
    }

    try {
        const user = users.find(u => u.id === userId);

        if (!user) {
            // Clear invalid ID from storage
            localStorage.removeItem('authToken');
            return { user: null, error: 'User not found for this session.' };
        }

        // Return a copy of the user object
        const { ...userWithoutPassword } = user;
        return { user: userWithoutPassword };

    } catch (error) {
        console.error("Error retrieving session:", error);
        return { user: null, error: 'An unknown error occurred during session retrieval.' };
    }
}

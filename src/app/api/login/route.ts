import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { users } from '@/lib/data';

const SECRET_KEY = process.env.JWT_SECRET || 'your-fallback-secret-key-for-demo';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    // Find user in mock data
    const user = users.find(u => u.username === username || u.email === username);

    // In a real app, you'd compare a hashed password. For demo, we accept any password if user exists.
    if (!user) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }
    
    // For the demo, let's assume the password is correct if the user is found.
    // The credentials can be pre-filled in the UI for ease of use.

    const payload = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
    };

    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

    return NextResponse.json({ token, user }, { status: 200 });

  } catch (error: any) {
    console.error('Error in login API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

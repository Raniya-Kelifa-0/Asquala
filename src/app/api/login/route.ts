
import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/data';
import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET || 'your-super-secret-key-that-is-long-enough';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required.' }, { status: 400 });
    }

    const user = users.find(u => u.username === username);

    // In a real app, you would hash and compare the password
    if (!user || password !== 'password') {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    // Omit sensitive data from the user object before creating the token
    const { ...userToSign } = user;

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      SECRET_KEY,
      { expiresIn: '1h' }
    );

    return NextResponse.json({ token, user: userToSign });

  } catch (error) {
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}

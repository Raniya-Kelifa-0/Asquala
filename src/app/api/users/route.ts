import { NextResponse } from 'next/server';
import { users } from '@/lib/data';

export async function GET(req: Request) {
  try {
    // In a real app, you'd verify the auth token. For the demo, we just return the mock data.
    return NextResponse.json(users);
  } catch (err) {
    console.error('Error in users API route:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

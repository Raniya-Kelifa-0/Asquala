
import { NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const user = await authenticate(req);
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized: Invalid or missing token.' }, { status: 401 });
    }

    // The 'authenticate' function already fetches the user details from the DB.
    return NextResponse.json(user);

  } catch (error) {
    console.error('Error in user profile API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

    
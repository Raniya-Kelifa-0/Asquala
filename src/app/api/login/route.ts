import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
      console.error('Backend API URL is not defined in environment variables.');
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const response = await fetch(`${backendApiUrl}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.error || 'Login failed' }, { status: response.status });
    }

    return NextResponse.json(data, { status: response.status });

  } catch (error: any) {
    console.error('Error in login API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

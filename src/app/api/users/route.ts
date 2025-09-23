
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const authorization = req.headers.get('Authorization');

    if (!authorization) {
      return NextResponse.json({ error: 'Authorization header is missing' }, { status: 401 });
    }

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
      console.error('Backend API URL is not defined in environment variables.');
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const response = await fetch(`${backendApiUrl}/users`, {
      headers: {
        'ngrok-skip-browser-warning': 'true',
        'Authorization': authorization,
      },
      cache: 'no-store'
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Backend fetch failed for users: ${response.status} ${errorText}`);
      let errorJson = { error: `Failed to fetch from backend: ${errorText}` };
      try {
        errorJson = JSON.parse(errorText);
      } catch (e) {}
      return NextResponse.json(errorJson, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
    
  } catch (err) {
    console.error('Error in users API route:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

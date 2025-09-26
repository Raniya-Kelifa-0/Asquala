
import { NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET all events
export async function GET(request: Request) {
  try {
    const user = await authenticate(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    const token = request.headers.get('Authorization');

    const response = await fetch(`${backendApiUrl}/events`, {
        headers: {
            'Authorization': token!,
            'ngrok-skip-browser-warning': 'true',
        },
        cache: 'no-store',
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({error: `Backend error: ${response.status}`}));
        return NextResponse.json({ error: errorData.error }, { status: response.status });
    }
    
    const events = await response.json();
    return NextResponse.json(events);

  } catch (err: any) {
    console.error("Error fetching events:", err);
    return NextResponse.json({ error: "Failed to fetch events." }, { status: 500 });
  }
}

// POST a new event
export async function POST(request: Request) {
    try {
        const user = await authenticate(request);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        
        const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
        const token = request.headers.get('Authorization');

        const response = await fetch(`${backendApiUrl}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token!,
                'ngrok-skip-browser-warning': 'true',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({error: `Backend error: ${response.status}`}));
            return NextResponse.json({ error: errorData.error }, { status: response.status });
        }

        const newEvent = await response.json();
        return NextResponse.json(newEvent, { status: 201 });

    } catch (err: any) {
        console.error("Error creating event:", err);
        return NextResponse.json({ error: "Failed to create event." }, { status: 500 });
    }
}

    
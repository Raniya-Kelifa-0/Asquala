
import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/auth';

const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

// GET all messages for the authenticated user
export async function GET(req: NextRequest) {
  const authResult = await authenticate(req);
  if (authResult.error) {
    return NextResponse.json({ error: authResult.error }, { status: 401 });
  }
  const { user } = authResult;

  if (!backendApiUrl) {
    return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
  }

  try {
    const response = await fetch(`${backendApiUrl}/messages`, {
      headers: {
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store'
    });

    if (!response.ok) {
        const errorData = await response.json();
        return NextResponse.json({ error: errorData.error || 'Failed to fetch messages' }, { status: response.status });
    }

    const allMessages = await response.json();
    
    // Filter messages where the current user is either sender or recipient
    const userMessages = allMessages.filter(
        (msg: any) => msg.senderid === user.id || msg.recipientid === user.id
    );

    return NextResponse.json(userMessages);

  } catch (error: any) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST a new message
export async function POST(req: NextRequest) {
  const authResult = await authenticate(req);
  if (authResult.error) {
    return NextResponse.json({ error: authResult.error }, { status: 401 });
  }

  if (!backendApiUrl) {
    return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
  }

  try {
    const body = await req.json();

    const response = await fetch(`${backendApiUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorData = await response.json();
        return NextResponse.json({ error: errorData.error || 'Failed to send message' }, { status: response.status });
    }

    const newMessage = await response.json();
    return NextResponse.json(newMessage, { status: 201 });

  } catch (error: any) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

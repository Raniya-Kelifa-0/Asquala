
import { NextRequest, NextResponse } from 'next/server';
import { messages } from '@/lib/data';
import { authenticate } from '@/lib/auth';
import type { Message } from '@/lib/types';

export async function GET(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const user = auth.user;
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 401 });

  // Filter messages where the current user is either the sender or recipient
  const userMessages = messages.filter(
    (msg) => msg.senderid === user.id || msg.recipientid === user.id
  );

  return NextResponse.json(userMessages);
}

export async function POST(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  try {
    const newMessage: Message = await req.json();
    
    // Basic validation
    if (!newMessage.senderid || !newMessage.recipientid || !newMessage.text) {
        return NextResponse.json({ error: "Missing required message fields" }, { status: 400 });
    }

    // Ensure the sender is the authenticated user
    if (newMessage.senderid !== auth.user?.id) {
        return NextResponse.json({ error: "Forbidden: You can only send messages as yourself." }, { status: 403 });
    }
    
    // Add to our mock data store
    messages.push(newMessage);

    return NextResponse.json(newMessage, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

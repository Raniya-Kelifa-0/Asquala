
import { NextResponse, NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import { users, messages } from '@/lib/data';
import type { Message, User } from '@/lib/types';

const SECRET_KEY = process.env.JWT_SECRET || 'your-fallback-secret-key-for-demo';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const token = authHeader.split(' ')[1];

    // Safely decode and verify the token
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded !== 'object') {
      throw new Error('Invalid token format');
    }
    
    jwt.verify(token, SECRET_KEY); // Verify the token's signature
    
    const userId = decoded.id;
    if (!userId) {
       return NextResponse.json({ error: "Invalid token: User ID missing" }, { status: 400 });
    }

    const userMessages = messages.filter(
      msg => msg.senderid === userId || msg.recipientid === userId
    );

    return NextResponse.json(userMessages);

  } catch (error) {
    return NextResponse.json({ error: "Invalid token or server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const token = authHeader.split(' ')[1];
    jwt.verify(token, SECRET_KEY);

    const body: Message = await req.json();

    const newMessage: Message = {
      ...body,
      id: body.id || `msg-${Date.now()}`,
      timestamp: new Date(body.timestamp)
    };
    
    messages.push(newMessage);

    return NextResponse.json(newMessage, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid token or server error" }, { status: 500 });
  }
}

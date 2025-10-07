import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { users } from '@/lib/data';
import type { User } from '@/lib/types';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();

    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update the user in the mock data array
    users[userIndex] = { ...users[userIndex], ...body };
    
    return NextResponse.json(users[userIndex]);
  } catch (error: any) {
    console.error('Error in PUT user API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Remove the user from the mock data array
    users.splice(userIndex, 1);
    
    return new NextResponse(null, { status: 204 }); // 204 No Content is appropriate for a successful deletion
  } catch (error: any) {
    console.error('Error in DELETE user API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

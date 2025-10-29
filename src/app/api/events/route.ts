
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { events } from '@/lib/data'; // Assuming events are now managed in data.ts
import type { CalendarEvent } from '@/lib/types';

// GET all events
export async function GET(req: NextRequest): Promise<NextResponse> {
  // In a real app, you'd have authentication here
  return NextResponse.json(events);
}

// POST a new event
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    
    if (!body.title || !body.start_date) {
      return NextResponse.json({ error: 'Title and start_date are required' }, { status: 400 });
    }

    const newEvent: CalendarEvent = {
      id: uuidv4(),
      title: body.title,
      description: body.description || null,
      start_date: body.start_date,
      end_date: body.end_date || null,
      type: body.type || 'event',
      is_all_day: body.is_all_day || false,
      audience: body.audience || 'all',
      academic_year: new Date().getFullYear().toString(),
    };

    events.push(newEvent);

    return NextResponse.json(newEvent, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

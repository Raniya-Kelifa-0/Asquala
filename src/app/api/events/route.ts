import { NextResponse } from 'next/server';
import { announcements } from '@/lib/data'; // Using announcements as a stand-in for events
import type { Announcement } from '@/lib/types';

export const dynamic = 'force-dynamic';

// GET all events
export async function GET(request: Request) {
  try {
    // For demo purposes, we will return the mock announcements as calendar events
    const events = announcements.map(announcement => ({
      id: announcement.id,
      title: announcement.title,
      start_date: announcement.date.toISOString(),
      end_date: announcement.date.toISOString(),
      description: announcement.content,
      type: 'school_event',
      audience: 'all',
      is_all_day: true,
      academic_year: '2024-2025'
    }));

    return NextResponse.json(events);

  } catch (err: any) {
    console.error("Error fetching events:", err);
    return NextResponse.json({ error: "Failed to fetch events." }, { status: 500 });
  }
}

// POST a new event
export async function POST(request: Request) {
    try {
        const body = await request.json();
        
        const newAnnouncement: Announcement = {
          id: body.id || `evt-${Date.now()}`,
          title: body.title,
          content: body.description,
          date: new Date(body.start_date),
        };
        
        // Add to the in-memory array
        announcements.unshift(newAnnouncement);

        const newEvent = {
            ...body,
            id: newAnnouncement.id
        };

        return NextResponse.json(newEvent, { status: 201 });

    } catch (err: any) {
        console.error("Error creating event:", err);
        return NextResponse.json({ error: "Failed to create event." }, { status: 500 });
    }
}

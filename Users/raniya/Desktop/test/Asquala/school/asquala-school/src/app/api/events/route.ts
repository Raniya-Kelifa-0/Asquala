
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { authenticate } from '@/lib/auth';

// GET all events
export async function GET(request: Request) {
  try {
    const user = await authenticate(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query("SELECT * FROM school_events ORDER BY start_date ASC");
    
    // The database stores dates as ISO strings, convert them to Date objects for the frontend
    const events = result.rows.map(event => ({
        ...event,
        date: new Date(event.start_date), // The calendar component expects a 'date' property
    }));

    return NextResponse.json(events);
  } catch (err: any) {
    console.error("Error fetching events:", err);
    return NextResponse.json({ error: "Failed to fetch events from the database." }, { status: 500 });
  }
}

// POST a new event
export async function POST(request: Request) {
    try {
        const user = await authenticate(request);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { title, description, start_date, end_date, type, is_all_day, audience, academic_year } = await request.json();

        if (!title || !start_date || !type || !academic_year) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const result = await pool.query(
            `INSERT INTO school_events
                (title, description, start_date, end_date, type, is_all_day, audience, academic_year)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`,
            [title, description, start_date, end_date, type, is_all_day, audience, academic_year]
        );

        const newEvent = {
            ...result.rows[0],
            date: new Date(result.rows[0].start_date)
        };

        return NextResponse.json(newEvent, { status: 201 });
    } catch (err: any) {
        console.error("Error creating event:", err);
        return NextResponse.json({ error: "Failed to create event." }, { status: 500 });
    }
}

    
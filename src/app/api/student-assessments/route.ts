
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    const response = await fetch(`${backendApiUrl}/student-assessments/${userId}`, {
      headers: { 'ngrok-skip-browser-warning': 'true', 'Authorization': token },
      cache: 'no-store'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.error || 'Failed to fetch student scores' }, { status: response.status });
    }
    
    const data = await response.json();

    // Filter by courseId and quarter on the proxy if provided
    const courseId = searchParams.get('courseId');
    const quarter = searchParams.get('quarter');

    if (courseId && quarter) {
        const filteredData = data.filter((score: any) => score.courseid === courseId && score.quarter === quarter);
        return NextResponse.json(filteredData);
    }
    
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

    // Sanitize the payload to only include fields the backend expects
    const sanitizedPayload = {
        userid: body.userid,
        assessment_id: body.assessment_id,
        student_score: body.student_score,
    };

    const response = await fetch(`${backendApiUrl}/student-assessments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true', 'Authorization': token },
      body: JSON.stringify(sanitizedPayload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.error || 'Failed to create student score' }, { status: response.status });
    }
    
    const data = await response.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

    
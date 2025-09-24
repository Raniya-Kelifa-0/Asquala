
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const authorization = request.headers.get('Authorization');
    if (!authorization) {
      return NextResponse.json({ error: 'Authorization header is missing' }, { status: 401 });
    }

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const response = await fetch(`${backendApiUrl}/exams`, {
      headers: {
        'ngrok-skip-browser-warning': 'true',
        'Authorization': authorization,
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorJson = { error: `Failed to fetch exams: ${errorText}` };
      try { errorJson = JSON.parse(errorText); } catch (e) {}
      return NextResponse.json(errorJson, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in GET exams API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
    try {
        const authorization = request.headers.get('Authorization');
        if (!authorization) {
            return NextResponse.json({ error: 'Authorization header is missing' }, { status: 401 });
        }

        const body = await request.json();
        
        // Convert subject array to comma-separated string if it's an array
        if (Array.isArray(body.subject)) {
            body.subject = body.subject.join(', ');
        }

        const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
        if (!backendApiUrl) {
            return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
        }

        const response = await fetch(`${backendApiUrl}/exams`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true',
                'Authorization': authorization,
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorText = await response.text();
            let errorJson = { error: `Failed to create exam: ${errorText}` };
            try { errorJson = JSON.parse(errorText); } catch (e) {}
            return NextResponse.json(errorJson, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json(data, { status: 201 });

    } catch (error) {
        console.error('Error in POST exams API route:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

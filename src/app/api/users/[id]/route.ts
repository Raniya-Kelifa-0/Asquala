
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();
    const authorization = req.headers.get('Authorization');

    if (!authorization) {
      return NextResponse.json({ error: 'Authorization header is missing' }, { status: 401 });
    }

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
      console.error('Backend API URL is not defined in environment variables.');
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const response = await fetch(`${backendApiUrl}/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authorization,
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorJson = { error: `Failed to update user: ${errorText}` };
      try {
        errorJson = JSON.parse(errorText);
      } catch (e) {}
      return NextResponse.json(errorJson, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error in PUT user API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const authorization = req.headers.get('Authorization');

    if (!authorization) {
      return NextResponse.json({ error: 'Authorization header is missing' }, { status: 401 });
    }

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
      console.error('Backend API URL is not defined in environment variables.');
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const response = await fetch(`${backendApiUrl}/users/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': authorization,
        'ngrok-skip-browser-warning': 'true',
      },
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      let errorJson = { error: `Failed to delete user: ${errorText}` };
      try {
        errorJson = JSON.parse(errorText);
      } catch (e) {}
      return NextResponse.json(errorJson, { status: response.status });
    }

    if (response.status === 204 || response.headers.get('content-length') === '0') {
        return new NextResponse(null, { status: 204 });
    }
    
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error in DELETE user API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}


import { NextRequest, NextResponse } from 'next/server';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = params;
    const body = await req.json();
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    
    const response = await fetch(`${backendApiUrl}/assessments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true', 'Authorization': token },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.error || 'Failed to update assessment' }, { status: response.status });
    }
    
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { id } = params;
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;

    const response = await fetch(`${backendApiUrl}/assessments/${id}`, {
      method: 'DELETE',
      headers: { 'ngrok-skip-browser-warning': 'true', 'Authorization': token },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.error || 'Failed to delete assessment' }, { status: response.status });
    }

    if (response.status === 204) {
        return new NextResponse(null, { status: 204 });
    }
    
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

    
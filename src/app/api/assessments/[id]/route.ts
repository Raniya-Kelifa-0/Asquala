
import { NextRequest, NextResponse } from 'next/server';

// This file contains placeholder handlers to satisfy the Next.js build process.
// The functionality is not required for this demo application.

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  return NextResponse.json({ message: "Not implemented" }, { status: 501 });
}


import { NextRequest, NextResponse } from 'next/server';
import pdf from 'pdf-parse';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Invalid file type. Please upload a PDF.' }, { status: 400 });
    }

    const fileBuffer = await file.arrayBuffer();
    const data = await pdf(Buffer.from(fileBuffer));

    return NextResponse.json({ text: data.text });

  } catch (error: any) {
    console.error('PDF parsing error:', error);
    return NextResponse.json({ error: 'Failed to parse PDF file.', details: error.message }, { status: 500 });
  }
}

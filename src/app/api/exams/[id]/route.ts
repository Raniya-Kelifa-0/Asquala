
import { NextRequest, NextResponse } from 'next/server';
import { exams } from '@/lib/data';
import type { Exam } from '@/lib/types';
import { authenticate } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  const auth = await authenticate(req);
  if (auth.error || auth.user?.role !== 'admin') {
      return NextResponse.json({ error: auth.error || "Forbidden" }, { status: 401 });
  }

  try {
    const { id } = params;
    const body = await req.json();

    const examIndex = exams.findIndex(exam => exam.id === id);

    if (examIndex === -1) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const updatedExam: Exam = {
      ...exams[examIndex],
      name: body.name,
      grade: body.grade,
      section: body.section,
      subject: Array.isArray(body.subject) ? body.subject : (body.subject || '').split(',').map((s:string) => s.trim()),
      startDate: new Date(body.startdate),
      endDate: new Date(body.enddate),
      status: body.status,
    };

    exams[examIndex] = updatedExam;

    return NextResponse.json(updatedExam);
  } catch (error: any) {
    console.error('Error in PUT exam API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
    const auth = await authenticate(req);
    if (auth.error || auth.user?.role !== 'admin') {
      return NextResponse.json({ error: auth.error || "Forbidden" }, { status: 401 });
    }
  try {
    const { id } = params;
    
    const examIndex = exams.findIndex(exam => exam.id === id);

    if (examIndex === -1) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }
    
    exams.splice(examIndex, 1);

    return NextResponse.json({ success: true, message: "Exam deleted successfully." });
  } catch (error: any) {
    console.error('Error in DELETE exam API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

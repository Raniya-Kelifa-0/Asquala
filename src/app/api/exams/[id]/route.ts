
import { NextRequest, NextResponse } from 'next/server';
import { exams } from '@/lib/data';
import type { Exam } from '@/lib/types';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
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
      subject: body.subject.split(',').map((s:string) => s.trim()),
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
  try {
    const { id } = params;
    
    const examIndex = exams.findIndex(exam => exam.id === id);

    if (examIndex === -1) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }
    
    exams.splice(examIndex, 1);

    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    console.error('Error in DELETE exam API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

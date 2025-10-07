import { NextResponse } from 'next/server';
import { exams } from '@/lib/data';
import type { Exam } from '@/lib/types';

export async function GET(request: Request) {
  try {
    // Simply return the mock data
    return NextResponse.json(exams);
  } catch (error) {
    console.error('Error in GET exams API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const newExam: Exam = {
          id: `exam-${Date.now()}`,
          name: body.name,
          grade: body.grade,
          section: body.section,
          subject: body.subject.split(',').map((s:string) => s.trim()),
          startDate: new Date(body.startdate),
          endDate: new Date(body.enddate),
          status: body.status,
        };

        exams.push(newExam);
        
        return NextResponse.json(newExam, { status: 201 });

    } catch (error) {
        console.error('Error in POST exams API route:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

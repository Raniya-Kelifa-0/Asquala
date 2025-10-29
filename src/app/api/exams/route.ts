
import { NextRequest, NextResponse } from 'next/server';
import { exams } from '@/lib/data';
import { authenticate } from '@/lib/auth';
import type { Exam } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }
  return NextResponse.json(exams);
}

export async function POST(req: NextRequest) {
    const auth = await authenticate(req);
    if (auth.error || auth.user?.role !== 'admin') {
      return NextResponse.json({ error: auth.error || "Forbidden" }, { status: 401 });
    }

    try {
      const body = await req.json();
      
      const newExam: Exam = {
        id: uuidv4(),
        name: body.name,
        grade: body.grade,
        section: body.section,
        subject: body.subject.split(',').map((s:string) => s.trim()),
        startDate: new Date(body.startdate),
        endDate: new Date(body.enddate),
        status: body.status,
      };

      exams.unshift(newExam);

      return NextResponse.json(newExam, { status: 201 });
    } catch (e: any) {
      return NextResponse.json({ error: `Invalid request: ${e.message}` }, { status: 400 });
    }
}

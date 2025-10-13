
import { NextRequest, NextResponse } from 'next/server';
import { assessments } from '@/lib/data';

// Mock API using local data
export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
    const quarter = searchParams.get('quarter');

    if (!courseId || !quarter) {
      return NextResponse.json({ error: 'courseId and quarter are required' }, { status: 400 });
    }
    
    const courseAssessments = assessments.filter(
        (asm) => asm.courseid === courseId && asm.quarter === quarter
    );

    return NextResponse.json(courseAssessments);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const newAssessment = {
      ...body,
      assessment_id: `asm-${Date.now()}`,
    };
    
    assessments.push(newAssessment);
    
    return NextResponse.json(newAssessment, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

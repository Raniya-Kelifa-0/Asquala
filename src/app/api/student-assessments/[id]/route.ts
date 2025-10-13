
import { NextRequest, NextResponse } from 'next/server';
import { studentAssessments } from '@/lib/data';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = params; // This is student_assessment_id
    const body = await req.json();

    const scoreIndex = studentAssessments.findIndex(sa => sa.student_assessment_id === id);

    if (scoreIndex === -1) {
        return NextResponse.json({ error: "Student score record not found"}, { status: 404 });
    }

    studentAssessments[scoreIndex] = { ...studentAssessments[scoreIndex], ...body };
    
    return NextResponse.json(studentAssessments[scoreIndex]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { id } = params; // This is student_assessment_id
    const scoreIndex = studentAssessments.findIndex(sa => sa.student_assessment_id === id);

    if (scoreIndex === -1) {
      return NextResponse.json({ error: "Student score record not found"}, { status: 404 });
    }

    const deleted = studentAssessments.splice(scoreIndex, 1);
    
    return NextResponse.json(deleted[0]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

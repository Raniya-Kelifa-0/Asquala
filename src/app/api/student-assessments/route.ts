
import { NextRequest, NextResponse } from 'next/server';
import { studentAssessments } from '@/lib/data';

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

    const userScores = studentAssessments.filter(sa => sa.userid === userId);
    
    return NextResponse.json(userScores);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const newScore = {
      ...body,
      student_assessment_id: `sa-${Date.now()}`,
    };

    studentAssessments.push(newScore);
    
    return NextResponse.json(newScore, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

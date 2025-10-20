
import { NextRequest, NextResponse } from 'next/server';
import { grades, reportCardStatus } from '@/lib/data';

export async function GET(req: NextRequest, { params }: { params: { userId: string } }) {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { userId } = params;
    const { searchParams } = new URL(req.url);
    const quarter = searchParams.get('quarter');
    
    // In a real app, you would fetch from a database. Here we filter mock data.
    let userGrades = grades.filter(g => g.userid === userId);

    if(quarter) {
        userGrades = userGrades.filter(g => g.quarter === quarter);
    }
    
    const data = {
        grades: userGrades,
        reportCardStatus: reportCardStatus
    };

    return NextResponse.json(data);

  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error: ' + error.message }, { status: 500 });
  }
}

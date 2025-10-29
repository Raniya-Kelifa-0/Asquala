
import { NextRequest, NextResponse } from 'next/server';
import { grades, reportCardStatus } from '@/lib/data';
import { authenticate } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { userId: string } }) {
    const auth = await authenticate(req);
    const { userId } = params;
    
    if (auth.error || (auth.user?.id !== userId && auth.user?.role !== 'admin')) {
      return NextResponse.json({ error: auth.error || "Forbidden" }, { status: 401 });
    }

    const studentGrades = grades.filter(g => g.userid === userId);

    return NextResponse.json({
        grades: studentGrades,
        reportCardStatus: reportCardStatus
    });
}

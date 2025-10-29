
import { NextRequest, NextResponse } from 'next/server';
import { assessments } from '@/lib/data';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = params;
    const body = await req.json();
    
    const assessmentIndex = assessments.findIndex(asm => asm.assessment_id === id);

    if (assessmentIndex === -1) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
    }

    assessments[assessmentIndex] = { ...assessments[assessmentIndex], ...body };

    return NextResponse.json(assessments[assessmentIndex]);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }): Promise<NextResponse> {
  try {
    const token = req.headers.get('Authorization');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { id } = params;
    const assessmentIndex = assessments.findIndex(asm => asm.assessment_id === id);

    if (assessmentIndex === -1) {
       return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
    }
    
    const deleted = assessments.splice(assessmentIndex, 1);

    if (deleted.length > 0) {
      return new NextResponse(null, { status: 204 });
    } else {
      return NextResponse.json({ error: 'Failed to delete assessment' }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/data';
import { authenticate } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  // Admins can see all users
  if (auth.user?.role === 'admin') {
    return NextResponse.json(users);
  }
  
  // Teachers can see students in their homeroom and other teachers
  if (auth.user?.role === 'teacher') {
    const teacher = auth.user;
    const teacherHomeroomGrade = teacher.homeroom_grade;
    const teacherHomeroomSection = teacher.homeroom_section;
    
    const relevantUsers = users.filter(u => {
        if (u.role === 'teacher') return true;
        if (u.role === 'student' && u.grade === teacherHomeroomGrade && u.section === teacherHomeroomSection) return true;
        return false;
    });
    return NextResponse.json(relevantUsers);
  }

  // Students can see teachers
  const teachers = users.filter(u => u.role === 'teacher');
  return NextResponse.json(teachers);
}

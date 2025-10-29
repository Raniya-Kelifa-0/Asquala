
import { NextRequest, NextResponse } from 'next/server';
import { courses, users } from '@/lib/data';
import { authenticate } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const auth = await authenticate(req);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  // Any authenticated user can view courses
  const coursesWithTeachers = courses.map(course => {
      const gradeStr = `Grade ${course.grade}`;
      const teacher = users.find(u => 
          u.role === 'teacher' && 
          Array.isArray(u.classestaught) &&
          u.classestaught.some(c => c.startsWith(gradeStr)) &&
          Array.isArray(u.subjects) &&
          u.subjects.includes(course.title)
      );
      return { ...course, teacher: teacher?.name };
  });

  return NextResponse.json(coursesWithTeachers);
}

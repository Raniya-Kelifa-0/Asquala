import { NextResponse } from 'next/server';
import { courses, users } from '@/lib/data';
import type { User } from '@/lib/types';

// This function simulates what your backend might do.
function getStreamForCategory(category: string): 'Natural' | 'Social' | 'Common' {
    const naturalScienceCategories = ['Mathematics', 'Science', 'Computer Science', 'Physics', 'Chemistry', 'Biology'];
    const socialScienceCategories = ['Social Studies', 'Geography', 'History', 'Economics', 'Citizenship & Ethics'];
    if (naturalScienceCategories.includes(category)) return 'Natural';
    if (socialScienceCategories.includes(category)) return 'Social';
    return 'Common';
}

export async function GET(request: Request) {
  try {
    // In a real app, you'd get the current user's role from the token.
    // For this demo, we're returning all courses with teacher details.

    const teachers: User[] = users.filter((user: User) => user.role === 'teacher');

    const coursesWithDetails = courses.map(course => {
      const courseGrade = `Grade ${course.grade}`;
      const teacher = teachers.find(t => {
        // Ensure subjects and classesTaught are arrays for consistent checking
        const subjects = Array.isArray(t.subjects) ? t.subjects : [];
        const classes = Array.isArray(t.classestaught) ? t.classestaught : [];
        
        const teachesSubject = subjects.includes(course.title);
        // Check if the teacher teaches any section of this grade (e.g., "Grade 9A", "Grade 9B")
        const teachesGrade = classes.some(c => c.startsWith(courseGrade));

        return teachesSubject && teachesGrade;
      });

      return {
        ...course,
        teacher: teacher ? teacher.name : 'Not Assigned',
        stream: getStreamForCategory(course.category),
      }
    });

    return NextResponse.json(coursesWithDetails);

  } catch (error: any) {
    console.error('Error in courses API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

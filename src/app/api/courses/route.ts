
import { NextResponse } from 'next/server';
import type { User } from '@/lib/types';

const naturalScienceCategories = ['Mathematics', 'Science', 'Computer Science', 'Physics', 'Chemistry', 'Biology'];
const socialScienceCategories = ['Social Studies', 'Geography', 'History', 'Economics', 'Citizenship & Ethics'];

function getStream(category: string): 'Natural' | 'Social' | 'Common' {
  if (naturalScienceCategories.includes(category)) {
    return 'Natural';
  }
  if (socialScienceCategories.includes(category)) {
    return 'Social';
  }
  return 'Common';
}

export async function GET(request: Request) {
  try {
    const authorization = request.headers.get('Authorization');

    if (!authorization) {
      return NextResponse.json({ error: 'Authorization header is missing' }, { status: 401 });
    }

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
      console.error('Backend API URL is not defined in environment variables.');
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const [coursesRes, usersRes] = await Promise.all([
        fetch(`${backendApiUrl}/courses`, {
            headers: { 'ngrok-skip-browser-warning': 'true', 'Authorization': authorization },
            cache: 'no-store'
        }),
        fetch(`${backendApiUrl}/users`, {
            headers: { 'ngrok-skip-browser-warning': 'true', 'Authorization': authorization },
            cache: 'no-store'
        })
    ]);

    if (!coursesRes.ok) {
      const errorText = await coursesRes.text();
      return NextResponse.json({ error: `Failed to fetch courses: ${errorText}` }, { status: coursesRes.status });
    }
    if (!usersRes.ok) {
        const errorText = await usersRes.text();
        return NextResponse.json({ error: `Failed to fetch users: ${errorText}` }, { status: usersRes.status });
    }

    const coursesData = await coursesRes.json();
    const usersData = await usersRes.json();

    const courses = Array.isArray(coursesData) ? coursesData : coursesData.courses;
    const users = Array.isArray(usersData) ? usersData : usersData.users;
    
    if (!Array.isArray(courses)) {
      return NextResponse.json({ error: "Unexpected course data format from backend." }, { status: 500 });
    }
    if (!Array.isArray(users)) {
        return NextResponse.json({ error: "Unexpected user data format from backend." }, { status: 500 });
    }
    
    const teachers: User[] = users.filter((user: User) => user.role === 'teacher');

    const coursesWithDetails = courses.map(course => {
      const courseGrade = `Grade ${course.grade}`;
      const teacher = teachers.find(t => {
        const subjects = Array.isArray(t.subjects) ? t.subjects : (t.subjects ? [t.subjects] : []);
        const classes = Array.isArray(t.classestaught) ? t.classestaught : (t.classestaught ? [t.classestaught] : []);
        
        const teachesSubject = subjects.includes(course.title);
        const teachesGrade = classes.some(c => c.startsWith(courseGrade));

        return teachesSubject && teachesGrade;
      });

      return {
        ...course,
        teacher: teacher ? teacher.name : 'Not Assigned',
        stream: getStream(course.category),
      }
    });

    const finalData = !Array.isArray(coursesData) ? { ...coursesData, courses: coursesWithDetails } : coursesWithDetails;

    return NextResponse.json(finalData);
  } catch (error: any) {
    console.error('Error in courses API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

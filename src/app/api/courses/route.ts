
import { NextResponse } from 'next/server';
import { users } from '@/lib/data';

const teachers = users.filter(user => user.role === 'teacher');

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

    const response = await fetch(`${backendApiUrl}/courses`, {
      headers: {
        'ngrok-skip-browser-warning': 'true',
        'Authorization': authorization,
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Backend fetch failed: ${response.status} ${errorText}`);
      let errorJson = { error: `Failed to fetch from backend: ${errorText}` };
       try {
        errorJson = JSON.parse(errorText);
      } catch (e) {}
      return NextResponse.json(errorJson, { status: response.status });
    }

    const data = await response.json();
    const courses = Array.isArray(data) ? data : data.courses;

    if (!Array.isArray(courses)) {
      return NextResponse.json({ error: "Unexpected data format from backend. Expected an array of courses." }, { status: 500 });
    }

    const teacherNames = teachers.map(t => t.name);

    if (teacherNames.length === 0) {
      console.warn("No teachers found in the data. Assigning 'Not Assigned'.");
    }

    const coursesWithDetails = courses.map(course => ({
      ...course,
      teacher: teacherNames.length > 0 
        ? teacherNames[Math.floor(Math.random() * teacherNames.length)] 
        : 'Not Assigned',
      stream: getStream(course.category),
    }));

    const finalData = !Array.isArray(data) ? { ...data, courses: coursesWithDetails } : coursesWithDetails;

    return NextResponse.json(finalData);
  } catch (error: any) {
    console.error('Error in courses API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

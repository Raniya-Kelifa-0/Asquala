
'use client';

import { useState, useEffect } from 'react';
import { CourseCard } from "@/components/course-card";
import type { Course, User } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import jwt from 'jsonwebtoken';

const MyClassesSkeleton = () => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-64" />
        ))}
    </div>
);

export default function TeacherClassesPage() {
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError("Authentication token not found. Please log in.");
        setIsLoading(false);
        return;
      }
      
      try {
        const decodedToken = jwt.decode(token) as { id?: string; userId?: string; username?: string };
        if (!decodedToken) throw new Error("Invalid token.");

        const userIdentifier = decodedToken.id || decodedToken.userId || decodedToken.username;
        if (!userIdentifier) throw new Error("Could not identify user from token.");

        const [usersRes, coursesRes] = await Promise.all([
          fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (!usersRes.ok) throw new Error('Failed to fetch users');
        if (!coursesRes.ok) throw new Error('Failed to fetch courses');

        const usersData = await usersRes.json();
        const allUsers: User[] = Array.isArray(usersData) ? usersData : (usersData.users || []);
        
        const coursesData = await coursesRes.json();
        const allCourses: Course[] = Array.isArray(coursesData) ? coursesData : (coursesData.courses || []);
        
        const currentTeacher = allUsers.find(u => (u.id === userIdentifier || u.username === userIdentifier) && u.role === 'teacher');
        
        if (!currentTeacher) {
          throw new Error('Logged-in user is not a teacher or could not be found.');
        }
        
        const teacherClassesTaught = Array.isArray(currentTeacher.classestaught) ? currentTeacher.classestaught : [];
        const teacherSubjects = Array.isArray(currentTeacher.subjects) ? currentTeacher.subjects : [];

        // Filter for subject-specific classes
        const assignedCourses = allCourses.filter(course => {
            const courseGradeString = `Grade ${course.grade}`;
            const teachesGrade = teacherClassesTaught.includes(courseGradeString);
            const teachesSubject = teacherSubjects.includes(course.title);
            return teachesGrade && teachesSubject;
        });

        let finalCourses = [...assignedCourses];
        
        // Handle homeroom case
        if (currentTeacher.homeroom_grade && currentTeacher.homeroom_section) {
            const homeroomGradeNumber = currentTeacher.homeroom_grade.replace('Grade ', '');
            
            // Find a representative course for the homeroom grade to create a card
            let homeroomCourse = allCourses.find(c => String(c.grade) === homeroomGradeNumber);

            if (homeroomCourse) {
                 // Check if a similar card doesn't already exist to avoid duplicates
                const homeroomCardExists = finalCourses.some(c => c.grade === homeroomCourse.grade)

                if (!homeroomCardExists) {
                    finalCourses.push({
                        ...homeroomCourse,
                        id: `homeroom-${currentTeacher.homeroom_grade}-${currentTeacher.homeroom_section}`,
                        title: `Homeroom: ${currentTeacher.homeroom_grade} Section ${currentTeacher.homeroom_section}`,
                        description: 'View all students in your homeroom class.',
                        category: 'Homeroom',
                    });
                }
            }
        }
        
        setTeacherCourses(finalCourses);


      } catch (err: any) {
        setError(err.message);
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Classes</h1>
        <p className="text-muted-foreground">
          View and manage your assigned classes for the current semester.
        </p>
      </div>

       {isLoading && <MyClassesSkeleton />}
       {error && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
       )}
       {!isLoading && !error && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {teacherCourses.map((course) => (
                <CourseCard key={course.id} course={course} role="teacher" />
                ))}
            </div>
       )}
      
       {!isLoading && !error && teacherCourses.length === 0 && (
          <div className="text-center py-16 bg-card rounded-lg">
            <h3 className="text-xl font-semibold">No Classes Assigned</h3>
            <p className="text-muted-foreground mt-2">Please contact an administrator to be assigned to a class.</p>
          </div>
        )}
    </div>
  );
}

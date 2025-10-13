
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Course, User } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, BookOpen, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';

const MyClassesSkeleton = () => (
    <div className="space-y-6">
        {[...Array(2)].map((_, i) => (
            <Card key={i}>
                <CardHeader>
                    <Skeleton className="h-8 w-1/3" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                </CardContent>
            </Card>
        ))}
    </div>
);

type GroupedCourses = {
  [grade: string]: Course[];
};

export default function TeacherClassesPage() {
  const [groupedCourses, setGroupedCourses] = useState<GroupedCourses>({});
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
        const sessionRes = await fetch('/api/auth/session', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!sessionRes.ok) throw new Error('Session validation failed. Please log in again.');
        const { user: loggedInUser } = await sessionRes.json();
        
        if (!loggedInUser) throw new Error("Could not identify user from token.");

        const userIdentifier = loggedInUser.id || loggedInUser.username;
        if (!userIdentifier) throw new Error("Could not identify user from token.");

        const [usersRes, coursesRes] = await Promise.all([
          fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (!usersRes.ok) throw new Error('Failed to fetch users');
        if (!coursesRes.ok) throw new Error('Failed to fetch courses');

        const allUsers: User[] = await usersRes.json();
        const allCourses: Course[] = await coursesRes.json();
        
        const currentTeacher = allUsers.find(u => (u.id === userIdentifier || u.username === userIdentifier) && u.role === 'teacher');
        
        if (!currentTeacher) {
          throw new Error('Logged-in user is not a teacher or could not be found.');
        }
        
        const teacherClassesTaught = Array.isArray(currentTeacher.classestaught) ? currentTeacher.classestaught : [];
        const teacherSubjects = Array.isArray(currentTeacher.subjects) ? currentTeacher.subjects : [];

        const assignedCourses = allCourses.filter(course => {
            const courseGradeString = `Grade ${course.grade}`;
            const teachesGrade = teacherClassesTaught.some(taughtClass => taughtClass.startsWith(courseGradeString));
            const teachesSubject = teacherSubjects.includes(course.title);
            return teachesGrade && teachesSubject;
        });

        // Group courses by grade
        const grouped = assignedCourses.reduce((acc: GroupedCourses, course: Course) => {
            const gradeKey = `Grade ${course.grade}`;
            if (!acc[gradeKey]) {
                acc[gradeKey] = [];
            }
            if (!acc[gradeKey].some(c => c.title === course.title)) {
              acc[gradeKey].push(course);
            }
            return acc;
        }, {});
        
        const sortedGroupedCourses: GroupedCourses = {};
        Object.keys(grouped).sort((a, b) => {
            const gradeA = parseInt(a.replace('Grade ', ''));
            const gradeB = parseInt(b.replace('Grade ', ''));
            return gradeA - gradeB;
        }).forEach(key => {
            sortedGroupedCourses[key] = grouped[key];
        });

        setGroupedCourses(sortedGroupedCourses);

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
          View your assigned classes for the current semester.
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
       {!isLoading && !error && Object.keys(groupedCourses).length > 0 && (
            <div className="space-y-6">
                {Object.entries(groupedCourses).map(([grade, courses]) => (
                    <Card key={grade}>
                        <CardHeader>
                            <CardTitle>{grade}</CardTitle>
                            <CardDescription>You are assigned to the following subjects in this grade level.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {courses.map(course => (
                                    <Link key={course.id} href={`/teacher/classes/${course.id}`} className="block">
                                        <div className="flex items-center justify-between p-4 border rounded-lg bg-background hover:bg-muted transition-colors">
                                            <div className="flex items-center gap-4">
                                                <BookOpen className="h-6 w-6 text-primary" />
                                                <div>
                                                    <h3 className="font-semibold">{course.title}</h3>
                                                    <p className="text-sm text-muted-foreground">{course.description}</p>
                                                </div>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
       )}
      
       {!isLoading && !error && Object.keys(groupedCourses).length === 0 && (
          <div className="text-center py-16 bg-card rounded-lg">
            <h3 className="text-xl font-semibold">No Classes Assigned</h3>
            <p className="text-muted-foreground mt-2">Please contact an administrator to be assigned to a class.</p>
          </div>
        )}
    </div>
  );
}

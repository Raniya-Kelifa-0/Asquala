
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Course, User } from "@/lib/types";
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, BookOpen, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { getSessionUser } from '@/lib/auth';
import { courses as allCourses } from '@/lib/data';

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
      
      try {
        const session = getSessionUser();
        if (!session.user) throw new Error("Could not identify user. Please log in.");

        const loggedInUser = session.user;
        
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate loading
        
        const teacherSubjects = Array.isArray(loggedInUser.subjects) ? loggedInUser.subjects : [];
        const teacherClasses = Array.isArray(loggedInUser.classestaught) ? loggedInUser.classestaught : [];

        // Filter courses: Match subject title AND ensure the teacher teaches that grade
        const assignedCourses = allCourses.filter(course => {
          const teachesSubject = teacherSubjects.includes(course.title);
          const courseGradeStr = `Grade ${course.grade}`;
          // Check if any of the teacher's assigned classes start with the course grade (handles "Grade 8" matching "Grade 8A")
          const teachesGrade = teacherClasses.some(tc => tc.startsWith(courseGradeStr));
          return teachesGrade && teachesSubject;
        });

        // Group courses by grade for display
        const grouped = assignedCourses.reduce((acc: GroupedCourses, course: Course) => {
            const gradeKey = `Grade ${course.grade}`;
            if (!acc[gradeKey]) acc[gradeKey] = [];
            if (!acc[gradeKey].some(c => c.id === course.id)) {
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
          View your assigned classes and manage your course materials.
        </p>
      </div>

       {isLoading ? (
            <MyClassesSkeleton />
        ) : error ? (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
       ) : Object.keys(groupedCourses).length > 0 ? (
            <div className="space-y-6">
                {Object.entries(groupedCourses).map(([grade, courses]) => (
                    <Card key={grade}>
                        <CardHeader>
                            <CardTitle>{grade}</CardTitle>
                            <CardDescription>Courses you are teaching for this grade level.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {courses.map(course => (
                                    <Link key={course.id} href={`/teacher/classes/${course.id}`} className="block">
                                        <div className="flex items-center justify-between p-4 border rounded-lg bg-background hover:bg-muted transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-primary/10 rounded-full">
                                                    <BookOpen className="h-6 w-6 text-primary" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold">{course.title}</h3>
                                                    <p className="text-sm text-muted-foreground line-clamp-1">{course.description}</p>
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
       ) : (
          <div className="text-center py-16 bg-card rounded-lg border border-dashed">
            <h3 className="text-xl font-semibold">No Classes Assigned</h3>
            <p className="text-muted-foreground mt-2">You don't have any courses matching your profile subjects and assigned grades.</p>
            <Button variant="outline" className="mt-4" asChild>
                <Link href="/teacher/profile">Check My Profile</Link>
            </Button>
          </div>
        )}
    </div>
  );
}

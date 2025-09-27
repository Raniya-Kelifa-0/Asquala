
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CourseCard } from "@/components/course-card";
import { announcements } from "@/lib/data"; // announcements can still come from mock data
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, BookOpen, LineChart, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { User, Course, UserProgress } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import jwt from 'jsonwebtoken';


const DashboardSkeleton = () => (
    <div className="space-y-8">
        <div>
            <Skeleton className="h-12 w-1/2" />
            <Skeleton className="h-4 w-3/4 mt-2" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <Skeleton className="h-48" />
                    <Skeleton className="h-48" />
                </div>
            </section>
            <aside className="space-y-4">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-64" />
            </aside>
        </div>
    </div>
);


export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress>({ enrolledCourseIds: [], completedLessonIds: {} });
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

      const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
      if (!backendApiUrl) {
          setError("Backend API URL is not configured.");
          setIsLoading(false);
          return;
      }

      try {
        // 1. Decode token to find user identifier
        const decodedToken = jwt.decode(token) as { id?: string; userId?: string; username?: string };
        if (!decodedToken) {
            throw new Error("Invalid token.");
        }
        const userIdentifier = decodedToken.id || decodedToken.userId || decodedToken.username;
        if (!userIdentifier) {
            throw new Error("Could not identify user from token.");
        }

        // 2. Fetch all users from the backend
        const userResponse = await fetch(`${backendApiUrl}/users`, { 
            headers: { 
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true'
            } 
        });

        if (!userResponse.ok) {
            const errorData = await userResponse.json();
            throw new Error(errorData.error || 'Failed to fetch user list');
        }
        
        const allUsers: User[] = await userResponse.json();
        
        // 3. Find the current user in the list
        const currentUser = allUsers.find(u => u.id === userIdentifier || u.username === userIdentifier);

        if (!currentUser) {
            throw new Error('Logged-in user not found in the user list.');
        }

        if (currentUser.role !== 'student') {
             throw new Error('Access denied. This dashboard is for students.');
        }

        setUser(currentUser);

        // 4. Fetch all courses
        const coursesResponse = await fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } });
        if (!coursesResponse.ok) {
             const errorData = await coursesResponse.json();
            throw new Error(errorData.error || 'Failed to fetch courses');
        }
        const coursesData = await coursesResponse.json();
        const allCourses = Array.isArray(coursesData) ? coursesData : coursesData.courses;

        // 5. Filter courses based on student's grade
        if (currentUser && currentUser.grade) {
          const studentCourses = allCourses.filter((course: Course) => `Grade ${course.grade}` === currentUser.grade);
          setEnrolledCourses(studentCourses);
        }
        
        // 6. Mock user progress for now
        setUserProgress({
            enrolledCourseIds: allCourses.map((c: Course) => c.id),
            completedLessonIds: {
                'eng6': ['eng6-1'],
                'math6': ['math6-1', 'math6-2'],
            },
        });

      } catch (err: any) {
        setError(err.message);
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const getProgress = (courseId: string, totalLessons?: number) => {
    if (!totalLessons) return 0;
    const completed = userProgress.completedLessonIds[courseId]?.length || 0;
    return (completed / totalLessons) * 100;
  }
  
  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    );
  }
  
  if (!user) {
     return <p>Could not load user data.</p>;
  }

  const isNationalExamYear = ['Grade 6', 'Grade 8', 'Grade 12'].includes(user.grade || '');
  const nationalExamGrade = user.grade?.split(' ')[1];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-headline animate-gradient bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] bg-clip-text text-transparent">Welcome back, {user.name.split(' ')[0]}!</h1>
        <p className="text-muted-foreground mt-2">
          Here’s a snapshot of your academic progress. Keep up the great work!
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Courses Enrolled</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enrolledCourses.length}</div>
            <p className="text-xs text-muted-foreground">for {user.grade}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Average</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user.averagescore || 'N/A'}%</div>
            <p className="text-xs text-muted-foreground">across all subjects</p>
          </CardContent>
        </Card>
      </div>

       {isNationalExamYear && (
        <Alert className="relative overflow-hidden border-0 bg-gradient-to-r from-primary via-accent to-primary text-primary-foreground">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative z-10 flex items-start gap-3">
                <span className="text-2xl" role="img" aria-label="Trophy Emoji">🏆</span>
                <div>
                    <AlertTitle className="font-bold">Milestone: National Exam Year!</AlertTitle>
                    <AlertDescription>
                        This is a key academic year. Your performance in the Grade {nationalExamGrade} national exam is crucial for your progression. Stay focused!
                    </AlertDescription>
                </div>
            </div>
        </Alert>
       )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold font-headline">My Courses</h2>
            {enrolledCourses.length > 4 && (
                <Button variant="ghost" asChild>
                    <Link href="/dashboard/courses">
                        View All
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            )}
          </div>
          {enrolledCourses.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {enrolledCourses.slice(0, 4).map((course) => (
                <CourseCard key={course.id} course={course} progress={getProgress(course.id, course.lessons?.length)} />
              ))}
            </div>
          ) : (
            <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                    <p>You are not enrolled in any courses for your grade yet.</p>
                    <Button variant="link" asChild className="mt-2">
                        <Link href="/dashboard/courses">Explore all courses</Link>
                    </Button>
                </CardContent>
            </Card>
          )}
        </section>

        <aside>
           <h2 className="text-2xl font-semibold font-headline mb-4">Recent Announcements</h2>
           <Card>
                <CardHeader>
                    <CardTitle>School-wide Updates</CardTitle>
                    <CardDescription>Stay informed about important news.</CardDescription>
                </CardHeader>
                <CardContent>
                    {announcements.length > 0 ? (
                        <div className="space-y-4">
                        {announcements.slice(0, 2).map((announcement) => (
                            <div key={announcement.id} className="flex items-start gap-4">
                                <div className="p-2 bg-primary/10 text-primary rounded-full mt-1">
                                    <Bell className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sm">{announcement.title}</h3>
                                    <p className="text-xs text-muted-foreground">{format(announcement.date, 'PPP')}</p>
                                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                        {announcement.content}
                                    </p>
                                </div>
                            </div>
                        ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground">
                        <p>No new announcements.</p>
                        </div>
                    )}
                </CardContent>
           </Card>
        </aside>
      </div>
    </div>
  )
}

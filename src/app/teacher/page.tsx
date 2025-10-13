
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Users, ClipboardCheck, Activity, AlertTriangle, Loader2 } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { User, Course } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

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
                    <Skeleton className="h-64" />
                    <Skeleton className="h-64" />
                </div>
            </section>
            <aside className="space-y-4">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-72" />
            </aside>
        </div>
    </div>
);


export default function TeacherDashboard() {
  const [teacher, setTeacher] = useState<User | null>(null);
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Mock data for assignments, as this is not in the user data model
  const assignmentsDue = 5; 
  const recentActivity = [];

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
        
        if (!sessionRes.ok) {
            throw new Error('Session validation failed. Please log in again.');
        }

        const { user: loggedInUser } = await sessionRes.json();

        if (!loggedInUser || loggedInUser.role !== 'teacher') {
            throw new Error('Could not verify teacher account. Please log in again.');
        }

        const userIdentifier = loggedInUser.id || loggedInUser.username;
        if (!userIdentifier) throw new Error("Could not identify user.");

        const [usersRes, coursesRes] = await Promise.all([
          fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (!usersRes.ok) throw new Error((await usersRes.json()).error || 'Failed to fetch users');
        if (!coursesRes.ok) throw new Error((await coursesRes.json()).error || 'Failed to fetch courses');

        const allUsers: User[] = await usersRes.json();
        const allCourses: Course[] = await coursesRes.json();
        
        const currentTeacher = allUsers.find(u => (u.id === userIdentifier || u.username === userIdentifier) && u.role === 'teacher');
        if (!currentTeacher) throw new Error('Logged-in user is not a teacher or could not be found.');
        setTeacher(currentTeacher);
        
        const teacherClassesTaught = Array.isArray(currentTeacher.classestaught) ? currentTeacher.classestaught : [];
        const teacherSubjects = Array.isArray(currentTeacher.subjects) ? currentTeacher.subjects : [];
        
        const assignedCourses = allCourses.filter(course => {
            const courseGradeString = `Grade ${course.grade}`;
            const teachesGrade = teacherClassesTaught.some(taughtClass => taughtClass.startsWith(courseGradeString));
            const teachesSubject = teacherSubjects.includes(course.title);
            return teachesGrade && teachesSubject;
        });

        setTeacherCourses(assignedCourses);

        const studentList = allUsers.filter(u => u.role === 'student');
        const relevantStudentIds = new Set<string>();

        studentList.forEach(student => {
             const studentGradeStr = student.grade;
             if (studentGradeStr && teacherClassesTaught.some(c => c.startsWith(studentGradeStr!))) {
                 relevantStudentIds.add(student.id);
             }
        });

        setTotalStudents(relevantStudentIds.size);

      } catch (err: any) {
        setError(err.message);
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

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
  
  if (!teacher) {
    return (
      <div className="flex items-center justify-center h-full">
         <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No Data</AlertTitle>
            <AlertDescription>Could not load teacher information.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-headline animate-gradient bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] bg-clip-text text-transparent">Welcome back, {teacher.name.split(' ')[0]}!</h1>
        <p className="text-muted-foreground mt-2">
          Here is a quick overview of your classes and student activities.
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teacherCourses.length}</div>
            <p className="text-xs text-muted-foreground">active classes this semester</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">across all your classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignments to Grade</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignmentsDue}</div>
            <p className="text-xs text-muted-foreground">waiting for your review</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <h2 className="text-2xl font-semibold font-headline mb-4">My Classes</h2>
           {teacherCourses.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {teacherCourses.map((course) => (
                        <CourseCard key={course.id} course={course} role="teacher" />
                    ))}
                </div>
            ) : (
                <Card className="flex items-center justify-center h-64">
                    <CardContent className="text-center p-6">
                        <p className="text-muted-foreground">You are not assigned to any classes yet.</p>
                    </CardContent>
                </Card>
            )}
        </section>

        <aside>
           <h2 className="text-2xl font-semibold font-headline mb-4">Recent Student Activity</h2>
           <Card>
            <CardContent className="pt-6">
                {recentActivity.length > 0 ? (
                    <div className="space-y-4">
                    {recentActivity.map((activity: any, index) => (
                        <div key={index} className="flex items-center gap-4">
                            {/* Avatar logic */}
                            <div className="text-sm">
                                <p>
                                    <span className="font-semibold">{activity.student?.name}</span> {activity.action} <span className="font-semibold">{activity.course}</span>.
                                </p>
                                <p className="text-xs text-muted-foreground">{activity.time}</p>
                            </div>
                        </div>
                    ))}
                     <Button variant="outline" className="w-full mt-4">View All Activity</Button>
                    </div>
                ) : (
                    <div className="text-center py-8 text-muted-foreground">
                        <Activity className="mx-auto h-8 w-8 mb-2" />
                        <p>No recent student activity.</p>
                    </div>
                )}
            </CardContent>
           </Card>
        </aside>
      </div>
    </div>
  )
}

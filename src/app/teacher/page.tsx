
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Users, ClipboardCheck, Activity, AlertTriangle } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { User, Course } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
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
        const decodedToken = jwt.decode(token) as { id?: string; userId?: string; username?: string };
        if (!decodedToken) throw new Error("Invalid token.");

        const userIdentifier = decodedToken.id || decodedToken.userId || decodedToken.username;
        if (!userIdentifier) throw new Error("Could not identify user from token.");

        const [usersRes, coursesRes] = await Promise.all([
          fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (!usersRes.ok) {
            const errorData = await usersRes.json();
            throw new Error(errorData.error || 'Failed to fetch users');
        }
        if (!coursesRes.ok) {
            const errorData = await coursesRes.json();
            throw new Error(errorData.error || 'Failed to fetch courses');
        }

        const allUsers: User[] = await usersRes.json();
        const coursesData = await coursesRes.json();
        const allCourses: Course[] = Array.isArray(coursesData) ? coursesData : coursesData.courses;
        
        const currentTeacher = allUsers.find(u => (u.id === userIdentifier || u.username === userIdentifier) && u.role === 'teacher');
        if (!currentTeacher) {
          throw new Error('Logged-in user is not a teacher or could not be found.');
        }
        setTeacher(currentTeacher);
        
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
                 // Check if a similar card doesn't already exist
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
        

        // Calculate total students
        const studentList = allUsers.filter(u => u.role === 'student');
        const relevantStudentIds = new Set<string>();

        // Add students from subject classes
        studentList.forEach(student => {
             const studentGradeStr = student.grade;
             if (studentGradeStr && teacherClassesTaught.includes(studentGradeStr)) {
                 const studentCourses = allCourses.filter(c => `Grade ${c.grade}` === studentGradeStr && teacherSubjects.includes(c.title));
                 if (studentCourses.length > 0) {
                     relevantStudentIds.add(student.id);
                 }
             }
        });
        
        // Add students from homeroom
        if (currentTeacher.homeroom_grade && currentTeacher.homeroom_section) {
            studentList.forEach(student => {
                if (student.grade === currentTeacher.homeroom_grade && student.section === currentTeacher.homeroom_section) {
                    relevantStudentIds.add(student.id);
                }
            });
        }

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
      <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>No Data</AlertTitle>
          <AlertDescription>Could not load teacher information.</AlertDescription>
      </Alert>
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
                            <Avatar>
                                <AvatarImage src={activity.student?.avatarUrl || ''} alt={activity.student?.name} data-ai-hint="user avatar" />
                                <AvatarFallback>{activity.student?.name.split(' ').map((n:string) => n[0]).join('')}</AvatarFallback>
                            </Avatar>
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

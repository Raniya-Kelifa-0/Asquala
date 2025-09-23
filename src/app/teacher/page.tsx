
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Users, ClipboardCheck, Activity } from "lucide-react";
import { courses, users, user as currentUser } from "@/lib/data";
import { CourseCard } from "@/components/course-card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function TeacherDashboard() {
  const teacher = users.find(u => u.role === 'teacher'); // Mock: assuming first teacher
  const teacherCourses = courses.slice(0, 4); // Mock data
  const totalStudents = users.filter(u => u.role === 'student').length;
  const assignmentsDue = 5; // Mock data

  const recentActivity = [
    { student: users.find(u=>u.id==='user-3'), action: 'submitted an assignment for', course: 'Physics', time: '2 hours ago' },
    { student: users.find(u=>u.id==='user-4'), action: 'completed a quiz in', course: 'Mathematics', time: '5 hours ago' },
    { student: users.find(u=>u.id==='user-7'), action: 'submitted an assignment for', course: 'Chemistry', time: '1 day ago' },
  ];

  if (!teacher) {
    return <div>Loading teacher data...</div>;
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
                    <CardContent className="text-center">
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
                    {recentActivity.map((activity, index) => (
                        <div key={index} className="flex items-center gap-4">
                            <Avatar>
                                <AvatarImage src={activity.student?.avatarUrl || ''} alt={activity.student?.name} data-ai-hint="user avatar" />
                                <AvatarFallback>{activity.student?.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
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

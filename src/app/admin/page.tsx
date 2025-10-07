
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CourseCard } from "@/components/course-card";
import { announcements } from "@/lib/data"; // announcements can still come from mock data
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, BookOpen, LineChart, ArrowRight, UserPlus, Users, ClipboardCheck } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { User, Course, Exam, Announcement } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, changeText }: { title: string, value: string | number, icon: React.ElementType, changeText?: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            {changeText && <p className="text-xs text-muted-foreground">{changeText}</p>}
        </CardContent>
    </Card>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    activeCourses: 0,
    examsScheduled: 0,
  });
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [latestAnnouncements, setLatestAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error("Not authenticated");

        const [usersRes, coursesRes, examsRes, announcementsRes] = await Promise.all([
          fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/exams', { headers: { 'Authorization': `Bearer ${token}` } }),
          // Assuming an API route for announcements exists or could be created.
          // For now, we'll fetch from mock data source.
          Promise.resolve({ ok: true, json: () => import('@/lib/data').then(mod => mod.announcements) }),
        ]);

        if (!usersRes.ok || !coursesRes.ok || !examsRes.ok || !announcementsRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const users: User[] = await usersRes.json();
        const courses: Course[] = await coursesRes.json();
        const exams: Exam[] = await examsRes.json();
        const announcementsData: Announcement[] = await announcementsRes.json();
        
        setStats({
          totalStudents: users.filter(u => u.role === 'student').length,
          totalTeachers: users.filter(u => u.role === 'teacher').length,
          activeCourses: courses.length,
          examsScheduled: exams.filter(e => e.status === 'Scheduled').length,
        });

        // Sort users by a simulated registration date and get the 5 most recent
        const sortedUsers = users
          .filter(u => u.role !== 'admin')
          .sort((a, b) => new Date(b.registrationDate || 0).getTime() - new Date(a.registrationDate || 0).getTime());
        setRecentUsers(sortedUsers.slice(0, 5));

        // Get the 3 latest announcements
        setLatestAnnouncements(announcementsData.slice(0, 3));

      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">
            Welcome to the Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
            Here is a quick overview of your school's activities.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Students" value={stats.totalStudents} icon={Users} changeText="+5 from last month" />
            <StatCard title="Total Teachers" value={stats.totalTeachers} icon={UserPlus} changeText="+1 from last month" />
            <StatCard title="Active Courses" value={stats.activeCourses} icon={BookOpen} changeText="+2 from last semester" />
            <StatCard title="Exams Scheduled" value={stats.examsScheduled} icon={ClipboardCheck} changeText="+3 this quarter" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <div>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>Newest members of the school community.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {recentUsers.map(user => (
                            <div key={user.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <Avatar>
                                        <AvatarImage src={user.avatarurl ?? undefined} data-ai-hint="person avatar" />
                                        <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold">{user.name}</p>
                                        <p className="text-sm text-muted-foreground">
                                          {user.role === 'student'
                                            ? `Grade ${user.grade || ''}, Section ${user.section || ''}`
                                            : `Teaches ${Array.isArray(user.subjects) && user.subjects.length > 0 ? user.subjects[0] : 'N/A'}`
                                          }
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <Badge variant={user.role === 'teacher' ? 'secondary' : 'outline'} className="capitalize mb-1">{user.role}</Badge>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(user.registrationDate!), { addSuffix: true })}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Latest Announcements</CardTitle>
                    <CardDescription>Recent school-wide updates.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     {latestAnnouncements.map(announcement => (
                        <div key={announcement.id} className="flex items-start gap-3">
                           <div className="p-2 bg-primary/10 rounded-full mt-1">
                             <Bell className="h-4 w-4 text-primary" />
                           </div>
                           <div>
                            <p className="font-semibold text-sm leading-tight">{announcement.title}</p>
                            <p className="text-xs text-muted-foreground">{format(announcement.date, 'PPP')}</p>
                           </div>
                        </div>
                     ))}
                      <Button variant="outline" className="w-full mt-4" asChild>
                        <Link href="/admin/announcements">Manage Announcements</Link>
                      </Button>
                </CardContent>
             </Card>
          </div>
        </>
      )}
    </div>
  );
}

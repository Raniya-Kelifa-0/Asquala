'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, ClipboardCheck, UserCheck } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Loader2 } from 'lucide-react';
import type { User, Course, Exam } from '@/lib/types';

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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error("Not authenticated");

        const [usersRes, coursesRes, examsRes] = await Promise.all([
          fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/exams', { headers: { 'Authorization': `Bearer ${token}` } }),
        ]);

        if (!usersRes.ok || !coursesRes.ok || !examsRes.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const users: User[] = await usersRes.json();
        const courses: Course[] = await coursesRes.json();
        const exams: Exam[] = await examsRes.json();
        
        setStats({
          totalStudents: users.filter(u => u.role === 'student').length,
          totalTeachers: users.filter(u => u.role === 'teacher').length,
          activeCourses: courses.length,
          examsScheduled: exams.filter(e => e.status === 'Scheduled').length,
        });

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
        <div className="flex items-center justify-center h-24">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Students" value={stats.totalStudents} icon={Users} changeText="+5 from last month" />
          <StatCard title="Total Teachers" value={stats.totalTeachers} icon={UserCheck} changeText="+1 from last month" />
          <StatCard title="Active Courses" value={stats.activeCourses} icon={BookOpen} changeText="+2 from last semester" />
          <StatCard title="Exams Scheduled" value={stats.examsScheduled} icon={ClipboardCheck} changeText="+3 this quarter" />
        </div>
      )}
      
      {/* Further sections for recent activities, announcements, etc. can be added here */}
    </div>
  );
}

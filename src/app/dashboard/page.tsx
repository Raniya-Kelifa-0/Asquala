
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { announcements, exams as mockExams } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, BookOpen, LineChart, ArrowRight, ClipboardCheck, Clock, Award } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { User, Course, UserProgress, Exam } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

const Countdown = ({ date, label }: { date: Date, label: string }) => {
  const [days, setDays] = useState(0);

  useEffect(() => {
    const calculateDays = () => {
      if (!isValid(date)) {
        setDays(0);
        return;
      }
      
      const today = new Date();
      const todayUTC = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      const examDateUTC = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

      const diffTime = examDateUTC.getTime() - todayUTC.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      setDays(diffDays >= 0 ? diffDays : 0);
    };

    calculateDays();
    const interval = setInterval(calculateDays, 1000 * 60 * 60);
    return () => clearInterval(interval);
  }, [date]);

  return (
    <div className="text-center bg-primary-foreground/20 text-primary-foreground p-3 rounded-lg w-32 h-32 flex flex-col items-center justify-center shadow-lg backdrop-blur-sm">
      <div className="text-5xl font-bold tracking-tighter">{days}</div>
      <div className="text-sm uppercase tracking-wider mt-1">{days === 1 ? 'Day' : 'Days'}</div>
       <div className="text-xs">{label}</div>
    </div>
  );
};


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
  const [upcomingExams, setUpcomingExams] = useState<Exam[]>([]);
  const [nationalExamDate, setNationalExamDate] = useState<Date | null>(null);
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
        // 1. Fetch current user info
        const sessionRes = await fetch('/api/auth/session', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!sessionRes.ok) throw new Error('Session validation failed. Please log in again.');

        const { user: loggedInUser } = await sessionRes.json();

        if (!loggedInUser || loggedInUser.role !== 'student') {
            throw new Error('Access denied. This dashboard is for students.');
        }
        setUser(loggedInUser);

        // 2. Process exams relevant to the student's grade
        if (loggedInUser && loggedInUser.grade) {
          const studentExams = mockExams.filter(exam => 
            exam.grade === loggedInUser.grade && exam.status === 'Scheduled'
          ).sort((a,b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
          setUpcomingExams(studentExams);

          // 3. Set national exam date
           if (loggedInUser.grade === 'Grade 6') {
             setNationalExamDate(parseISO(process.env.NEXT_PUBLIC_GRADE_6_EXAM || ''));
           } else if (loggedInUser.grade === 'Grade 8') {
             setNationalExamDate(parseISO(process.env.NEXT_PUBLIC_GRADE_8_EXAM || ''));
           } else if (loggedInUser.grade === 'Grade 12') {
             setNationalExamDate(parseISO(process.env.NEXT_PUBLIC_GRADE_12_EXAM || ''));
           }
        }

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
  
  if (!user) {
     return (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Could not load user data. Please try logging in again.</AlertDescription>
        </Alert>
     );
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
      
       {isNationalExamYear && (
         <Card id="national-exam-card" className="relative overflow-hidden bg-gradient-to-r from-primary to-accent border-0 text-primary-foreground">
             <div className="absolute inset-0 bg-black/20"></div>
             <CardContent className="relative z-10 p-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <Award className="h-12 w-12 text-yellow-300 flex-shrink-0" />
                        <div>
                            <CardTitle className="font-bold text-xl">Milestone: National Exam Year!</CardTitle>
                            <CardDescription className="text-primary-foreground/90 mt-1">
                                This is a key academic year. Your performance in the Grade {nationalExamGrade} national exam is crucial for your progression. Stay focused!
                            </CardDescription>
                        </div>
                    </div>
                     {nationalExamDate && isValid(nationalExamDate) && (
                        <Countdown date={nationalExamDate} label="until exam day" />
                     )}
                </div>
            </CardContent>
        </Card>
       )}

      <div id="dashboard-stats-grid" className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingExams.length}</div>
            <p className="text-xs text-muted-foreground">scheduled this term</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section id="upcoming-exams-section" className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold font-headline">Upcoming Exams & Deadlines</h2>
          </div>
          {upcomingExams.length > 0 ? (
            <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                      {upcomingExams.map((exam) => {
                          const examDate = parseISO(exam.startDate.toString());
                          return (
                            <div key={exam.id} className="flex items-center justify-between p-4 rounded-lg border">
                              <div className="flex items-center gap-4">
                                <div className="flex flex-col items-center justify-center bg-muted rounded-md p-2 w-16">
                                    <span className="text-sm font-bold text-primary">{isValid(examDate) ? format(examDate, 'MMM') : '??'}</span>
                                    <span className="text-2xl font-bold">{isValid(examDate) ? format(examDate, 'dd') : '??'}</span>
                                </div>
                                <div>
                                    <h3 className="font-semibold">{exam.name}</h3>
                                    <p className="text-sm text-muted-foreground">
                                    {Array.isArray(exam.subject) ? exam.subject.join(', ') : exam.subject}
                                    </p>
                                </div>
                              </div>
                              <Badge variant="outline">{exam.status}</Badge>
                            </div>
                          );
                      })}
                  </div>
                </CardContent>
            </Card>
          ) : (
            <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                    <p>No upcoming exams scheduled for your grade yet.</p>
                </CardContent>
            </Card>
          )}
        </section>

        <aside id="announcements-section">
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

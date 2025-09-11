
"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, BookOpen, GraduationCap, CalendarClock, UserPlus, Megaphone, CalendarPlus } from "lucide-react";
import { NewStudentDialog } from "@/components/new-student-dialog";
import { NewTeacherDialog } from "@/components/new-teacher-dialog";
import { NewAnnouncementDialog } from "@/components/new-announcement-dialog";
import { NewExamDialog } from "@/components/new-exam-dialog";
import { Button } from "@/components/ui/button";
import { exams } from "@/lib/data";
import { format } from "date-fns";

export default function AdminDashboard() {
  const [isStudentDialogOpen, setStudentDialogOpen] = useState(false);
  const [isTeacherDialogOpen, setTeacherDialogOpen] = useState(false);
  const [isAnnouncementDialogOpen, setAnnouncementDialogOpen] = useState(false);
  const [isExamDialogOpen, setExamDialogOpen] = useState(false);

  const stats = [
    { title: "Total Students", value: "1,250", icon: GraduationCap, description: "+20.1% from last month" },
    { title: "Total Teachers", value: "75", icon: Users, description: "+180.1% from last month" },
    { title: "Courses Offered", value: "25", icon: BookOpen, description: "+5 from last year" },
    { title: "Upcoming Exams", value: "3", icon: CalendarClock, description: "In the next 30 days" },
  ];

  const quickActions = [
      { label: "Add Student", icon: UserPlus, action: () => setStudentDialogOpen(true) },
      { label: "Add Teacher", icon: UserPlus, action: () => setTeacherDialogOpen(true) },
      { label: "Schedule Exam", icon: CalendarPlus, action: () => setExamDialogOpen(true) },
      { label: "New Announcement", icon: Megaphone, action: () => setAnnouncementDialogOpen(true) },
  ];

  const upcomingExams = exams
    .filter(e => e.startDate > new Date())
    .sort((a,b) => a.startDate.getTime() - b.startDate.getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, Admin! Here's an overview of your school.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>A log of recent administrative actions and events.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground text-sm">No recent activity to display.</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Notifications & Alerts</CardTitle>
                    <CardDescription>Urgent items that require your attention.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground text-sm">All clear! No urgent notifications.</p>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                        {quickActions.map(action => (
                            <Button key={action.label} variant="outline" className="flex-col h-24" onClick={action.action}>
                                <action.icon className="h-6 w-6 mb-2" />
                                <span>{action.label}</span>
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Upcoming Exams & Events</CardTitle>
                    <CardDescription>Key dates to keep in mind.</CardDescription>
                </CardHeader>
                <CardContent>
                    {upcomingExams.length > 0 ? (
                        <div className="space-y-3">
                            {upcomingExams.map(exam => (
                                <div key={exam.id} className="flex items-center justify-between text-sm">
                                    <div>
                                        <p className="font-medium">{exam.name}</p>
                                        <p className="text-xs text-muted-foreground">{exam.grade} - {exam.subject}</p>
                                    </div>
                                    <p className="font-semibold">{format(exam.startDate, 'MMM d')}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-sm">No upcoming events.</p>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>

      <NewStudentDialog open={isStudentDialogOpen} onOpenChange={setStudentDialogOpen} onStudentAdded={() => {}} />
      <NewTeacherDialog open={isTeacherDialogOpen} onOpenChange={setTeacherDialogOpen} onTeacherAdded={() => {}} />
      <NewAnnouncementDialog open={isAnnouncementDialogOpen} onOpenChange={setAnnouncementDialogOpen} onAnnouncementAdded={() => {}} />
      <NewExamDialog open={isExamDialogOpen} onOpenChange={setExamDialogOpen} onExamScheduled={() => {}} />
    </div>
  );
}

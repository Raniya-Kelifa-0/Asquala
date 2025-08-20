
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, BookOpen, Bell, GraduationCap, DollarSign, CalendarClock, UserPlus, FileText, Megaphone, CalendarPlus } from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    { title: "Total Students", value: "1,250", icon: GraduationCap, description: "+20.1% from last month" },
    { title: "Total Teachers", value: "75", icon: Users, description: "+180.1% from last month" },
    { title: "Fee Collection", value: "ETB 45,231.89", icon: DollarSign, description: "+19% from last month" },
    { title: "Today's Attendance", value: "92.5%", icon: CalendarClock, description: "-2% from yesterday" },
  ];

  const quickActions = [
      { label: "Add Student", icon: UserPlus },
      { label: "Add Teacher", icon: UserPlus },
      { label: "Schedule Exam", icon: CalendarPlus },
      { label: "Generate Report", icon: FileText },
      { label: "Send Notification", icon: Megaphone },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, Admin! Here's an overview of your school.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
            {quickActions.map(action => (
                <Button key={action.label} variant="outline">
                    <action.icon className="mr-2 h-4 w-4" />
                    {action.label}
                </Button>
            ))}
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
        <Card className="lg:col-span-2">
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
                <CardTitle>Upcoming Exams & Events</CardTitle>
                <CardDescription>Key dates to keep in mind.</CardDescription>
            </CardHeader>
            <CardContent>
                 <p className="text-muted-foreground text-sm">No upcoming events.</p>
            </CardContent>
        </Card>
      </div>
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Financial Overview</CardTitle>
                <CardDescription>Summary of fee collections.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-sm">Financial data is not yet available.</p>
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

    </div>
  );
}

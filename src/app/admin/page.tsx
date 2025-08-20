import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, BookOpen, Bell, GraduationCap } from "lucide-react";

export default function AdminDashboard() {
  const stats = [
    { title: "Total Students", value: "1,250", icon: GraduationCap },
    { title: "Total Teachers", value: "75", icon: Users },
    { title: "Active Courses", value: "48", icon: BookOpen },
    { title: "Pending Approvals", value: "12", icon: Bell },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, Admin! Here's an overview of your school.
        </p>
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
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>A log of recent administrative actions.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-sm">No recent activity to display.</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>Overview of system health and performance.</CardDescription>
            </CardHeader>
            <CardContent>
                 <p className="text-muted-foreground text-sm">All systems are operational.</p>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}

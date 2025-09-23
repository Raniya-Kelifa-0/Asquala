
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, ClipboardCheck, LineChart } from "lucide-react";
import { cookies } from "next/headers";
import type { User, Course } from "@/lib/types";

async function getStats(token: string | undefined) {
    if (!token) {
        return { studentCount: 0, courseCount: 0 };
    }

    try {
        const headers = {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
        };

        const [usersRes, coursesRes] = await Promise.all([
            fetch(`${process.env.NEXT_PUBLIC_BACKEND_API_URL}/users`, { headers, cache: 'no-store' }),
            fetch(`${process.env.NEXT_PUBLIC_BACKEND_API_URL}/courses`, { headers, cache: 'no-store' })
        ]);

        let studentCount = 0;
        if (usersRes.ok) {
            const usersData = await usersRes.json();
            const users: User[] = Array.isArray(usersData) ? usersData : usersData.users || [];
            studentCount = users.filter(u => u.role === 'student').length;
        } else {
            console.error("Failed to fetch users:", await usersRes.text());
        }

        let courseCount = 0;
        if (coursesRes.ok) {
            const coursesData = await coursesRes.json();
            const courses: Course[] = Array.isArray(coursesData) ? coursesData : coursesData.courses || [];
            courseCount = courses.length;
        } else {
            console.error("Failed to fetch courses:", await coursesRes.text());
        }
        
        return { studentCount, courseCount };
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        return { studentCount: 0, courseCount: 0 };
    }
}


export default async function AdminDashboard() {
  const cookieStore = cookies();
  const token = cookieStore.get('authToken')?.value;
  const { studentCount, courseCount } = await getStats(token);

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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentCount}</div>
            <p className="text-xs text-muted-foreground">Currently enrolled</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courseCount}</div>
            <p className="text-xs text-muted-foreground">Across all grades</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Exams Scheduled</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+27</div>
            <p className="text-xs text-muted-foreground">+8.3% from last week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Student Performance</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8.8/10</div>
            <p className="text-xs text-muted-foreground">Average score is up 3%</p>
          </CardContent>
        </Card>
      </div>
      {/* Further sections for recent activities, announcements, etc. can be added here */}
    </div>
  );
}

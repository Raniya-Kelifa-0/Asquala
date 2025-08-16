import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, BookOpen, BarChart3, Clock } from "lucide-react";
import { courses, user, users } from "@/lib/data";
import { CourseCard } from "@/components/course-card";

export default function TeacherDashboard() {
  // Assuming the logged-in user is a teacher. 
  // In a real app, this would be based on the actual teacher's ID.
  const teacherCourses = courses.slice(0, 2); // Mock: Teacher is assigned first 2 courses
  const totalStudents = users.filter(u => u.role === 'Student').length;


  const stats = [
    { title: "My Courses", value: teacherCourses.length, icon: BookOpen },
    { title: "Total Students", value: totalStudents, icon: Users },
    { title: "Avg. Engagement", value: "82%", icon: BarChart3 },
    { title: "Office Hours", value: "3-5 PM M/W/F", icon: Clock },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Teacher Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening with your classes today.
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
      
      <section>
        <h2 className="text-2xl font-semibold font-headline mb-4">My Assigned Courses</h2>
        {teacherCourses.length > 0 ? (
           <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teacherCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <p>You are not assigned to any courses yet.</p>
        )}
      </section>

    </div>
  );
}


import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, BookOpen, BarChart3, Clock, Megaphone } from "lucide-react";
import { courses, user, users, announcements } from "@/lib/data";
import { CourseCard } from "@/components/course-card";
import { format } from "date-fns";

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
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
            <h2 className="text-2xl font-semibold font-headline mb-4">My Assigned Courses</h2>
            {teacherCourses.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                {teacherCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
                ))}
            </div>
            ) : (
            <p>You are not assigned to any courses yet.</p>
            )}
        </section>

        <aside>
           <h2 className="text-2xl font-semibold font-headline mb-4">Announcements</h2>
           <Card>
            <CardContent className="pt-6">
                {announcements.length > 0 ? (
                    <div className="space-y-4">
                    {announcements.map((announcement) => (
                        <div key={announcement.id} className="flex items-start gap-4">
                            <div className="p-2 bg-primary/10 text-primary rounded-full">
                                <Megaphone className="h-5 w-5" />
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
  );
}

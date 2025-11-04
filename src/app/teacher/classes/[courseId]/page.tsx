import { notFound } from "next/navigation";
import { getCourseById, users, getAllCourses } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Course } from "@/lib/types";

export async function generateStaticParams() {
  const courses = await getAllCourses();
  return courses.map((course: Course) => ({
    courseId: course.id,
  }));
}

interface PageProps {
  params: Promise<{ courseId: string }>;
}

export default async function TeacherClassDetailsPage({ params }: PageProps) {
  // Await the params Promise
  const { courseId } = await params;

  const course = getCourseById(courseId);
  if (!course) {
    notFound();
  }

  // Mock: filter students who are in this teacher's class.
  const enrolledStudents = users.filter((u) => u.role === "student").slice(0, 5);

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/teacher">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/teacher/classes">My Classes</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{course.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div>
        <h1 className="text-3xl font-bold font-headline">{course.title}</h1>
        <p className="text-muted-foreground">{course.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Student Roster</CardTitle>
              <CardDescription>
                A list of all students enrolled in this class.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Student ID</TableHead>
                    <TableHead className="text-center">Overall Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrolledStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage
                              src={student.avatarurl!}
                              alt={student.name}
                            />
                            <AvatarFallback>
                              {student.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <p className="font-medium">{student.name}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {student.studentid}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            student.averagescore &&
                            student.averagescore >= 80
                              ? "default"
                              : "secondary"
                          }
                        >
                          {student.averagescore}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <aside>
          <Card>
            <CardHeader>
              <CardTitle>Class Schedule</CardTitle>
              <CardDescription>
                Upcoming lectures and events.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Class schedule details will be displayed here.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
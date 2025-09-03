import { CourseCard } from "@/components/course-card";
import { courses } from "@/lib/data";

export default function TeacherClassesPage() {
  // Mock: In a real app, you'd fetch courses assigned to the logged-in teacher.
  const teacherCourses = courses.slice(0, 4); 

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Classes</h1>
        <p className="text-muted-foreground">
          View and manage your assigned classes for the current semester.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {teacherCourses.map((course) => (
          <CourseCard key={course.id} course={course} role="teacher" />
        ))}
      </div>
       {teacherCourses.length === 0 && (
          <div className="text-center py-16 bg-card rounded-lg">
            <h3 className="text-xl font-semibold">No Classes Assigned</h3>
            <p className="text-muted-foreground mt-2">Please contact an administrator to be assigned to a class.</p>
          </div>
        )}
    </div>
  );
}

import { CourseCard } from "@/components/course-card"
import { courses, user, userProgress } from "@/lib/data"

export default function Dashboard() {
  const enrolledCourses = courses.filter((course) =>
    userProgress.enrolledCourseIds.includes(course.id)
  )

  const getProgress = (courseId: string, totalLessons: number) => {
    const completed = userProgress.completedLessonIds[courseId]?.length || 0;
    if (totalLessons === 0) return 0;
    return (completed / totalLessons) * 100;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Welcome back, {user.name.split(' ')[0]}!</h1>
        <p className="text-muted-foreground">
          Continue your learning journey and achieve your goals.
        </p>
      </div>

      <section>
        <h2 className="text-2xl font-semibold font-headline mb-4">My Courses</h2>
        {enrolledCourses.length > 0 ? (
           <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {enrolledCourses.map((course) => (
              <CourseCard key={course.id} course={course} progress={getProgress(course.id, course.lessons.length)} />
            ))}
          </div>
        ) : (
          <p>You are not enrolled in any courses yet. <a href="/dashboard/courses" className="text-primary underline">Explore courses</a> to get started.</p>
        )}
      </section>
    </div>
  )
}

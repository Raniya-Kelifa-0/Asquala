
import { CourseCard } from "@/components/course-card"
import { courses, user, userProgress, announcements } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, AlertTriangle, Trophy } from "lucide-react"
import { format } from "date-fns"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function Dashboard() {
  const enrolledCourses = courses.filter((course) =>
    userProgress.enrolledCourseIds.includes(course.id) && course.grade === user.grade
  )

  const getProgress = (courseId: string, totalLessons: number) => {
    const completed = userProgress.completedLessonIds[courseId]?.length || 0;
    if (totalLessons === 0) return 0;
    return (completed / totalLessons) * 100;
  }
  
  const isNationalExamYear = ['Grade 6', 'Grade 8', 'Grade 12'].includes(user.grade || '');
  const nationalExamGrade = user.grade?.split(' ')[1];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-headline animate-gradient bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] bg-clip-text text-transparent">Welcome back, {user.name.split(' ')[0]}!</h1>
        <p className="text-muted-foreground mt-2">
          Continue your learning journey and achieve your goals.
        </p>
      </div>

       {isNationalExamYear && (
        <Alert className="relative overflow-hidden border-0 bg-gradient-to-r from-primary via-accent to-primary text-primary-foreground">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative z-10 flex items-start gap-3">
                <span className="text-2xl" role="img" aria-label="Trophy Emoji">🏆</span>
                <div>
                    <AlertTitle className="font-bold">Milestone: National Exam Year!</AlertTitle>
                    <AlertDescription>
                        This is a key academic year. Your performance in the Grade {nationalExamGrade} national exam is crucial for your progression. Stay focused!
                    </AlertDescription>
                </div>
            </div>
        </Alert>
       )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <h2 className="text-2xl font-semibold font-headline mb-4">My Courses</h2>
          {enrolledCourses.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {enrolledCourses.map((course) => (
                <CourseCard key={course.id} course={course} progress={getProgress(course.id, course.lessons.length)} />
              ))}
            </div>
          ) : (
            <p>You are not enrolled in any courses yet. <a href="/dashboard/courses" className="text-primary underline">Explore courses</a> to get started.</p>
          )}
        </section>

        <aside>
           <h2 className="text-2xl font-semibold font-headline mb-4">Recent Announcements</h2>
           <Card>
            <CardContent className="pt-6">
                {announcements.length > 0 ? (
                    <div className="space-y-4">
                    {announcements.map((announcement) => (
                        <div key={announcement.id} className="flex items-start gap-4">
                            <div className="p-2 bg-primary/10 text-primary rounded-full">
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

import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle, Circle, PlayCircle } from "lucide-react"
import { getCourseById, userProgress } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function CoursePage({ params }: { params: { courseId: string } }) {
  const course = getCourseById(params.courseId)

  if (!course) {
    notFound()
  }

  const completedLessons = userProgress.completedLessonIds[course.id] || []
  const progress = Math.round((completedLessons.length / course.lessons.length) * 100)

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        <div className="md:col-span-2 space-y-3">
          <Badge variant="secondary">{course.category}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold font-headline">{course.title}</h1>
          <p className="text-md md:text-lg text-muted-foreground">{course.description}</p>
        </div>
        <div className="relative h-48 w-full md:h-auto md:aspect-[4/3] rounded-lg overflow-hidden">
          <Image
            src={course.image}
            alt={course.title}
            fill
            className="object-cover"
            data-ai-hint={`${course.category} course`}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold whitespace-nowrap">{progress}% complete</span>
            <Progress value={progress} className="flex-1" />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {completedLessons.length} of {course.lessons.length} lessons completed.
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Course Content</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {course.lessons.map((lesson, index) => {
              const isCompleted = completedLessons.includes(lesson.id)
              return (
                <Link
                  key={lesson.id}
                  href={`/dashboard/courses/${course.id}/${lesson.id}`}
                  className="block p-4 rounded-md transition-colors border hover:bg-accent/50"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      {isCompleted ? (
                        <CheckCircle className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                      ) : (
                        <Circle className="h-6 w-6 text-muted-foreground/30 flex-shrink-0 mt-1" />
                      )}
                      <div>
                        <p className="font-medium leading-tight">
                          {index + 1}. {lesson.title}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1 sm:hidden">Tap to start lesson</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-2 mt-2 sm:mt-0 ml-auto">
                      {isCompleted ? 'Review' : 'Start'}
                      <PlayCircle className="h-4 w-4"/>
                    </Button>
                  </div>
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

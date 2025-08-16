import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle, Circle } from "lucide-react"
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
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          <Badge variant="secondary">{course.category}</Badge>
          <h1 className="text-4xl font-bold font-headline">{course.title}</h1>
          <p className="text-lg text-muted-foreground">{course.description}</p>
        </div>
        <div className="relative h-48 w-full md:h-full rounded-lg overflow-hidden">
          <Image
            src={course.image}
            alt={course.title}
            layout="fill"
            objectFit="cover"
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
            <Progress value={progress} className="flex-1" />
            <span className="font-semibold">{progress}%</span>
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
                  className="flex items-center justify-between p-4 rounded-md transition-colors hover:bg-accent/50"
                >
                  <div className="flex items-center gap-4">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-primary" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground/50" />
                    )}
                    <div>
                      <p className="font-medium">
                        {index + 1}. {lesson.title}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">Start Lesson</Button>
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

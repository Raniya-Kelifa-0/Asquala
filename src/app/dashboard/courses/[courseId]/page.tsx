
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BookText, Calculator } from "lucide-react"
import { getCourseById } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const subjectIcons: { [key: string]: React.ElementType } = {
  "Mathematics": Calculator,
  "Default": BookText
}

export default function CoursePage({ params }: { params: { courseId: string } }) {
  const course = getCourseById(params.courseId)

  if (!course) {
    notFound()
  }
  
  const Icon = subjectIcons[course.category] || subjectIcons.Default;
  const hasTextbook = (course.title === 'Mathematics' && course.grade === 8) || (course.title === 'Biology' && course.grade === 8);
  const textbookLink = `/dashboard/courses/${course.id}/textbook`;


  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        <div className="md:col-span-2 space-y-3">
          <Badge variant="secondary">{course.category}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold font-headline">{course.title}</h1>
          <p className="text-md md:text-lg text-muted-foreground">{course.description}</p>
        </div>
        <div className="relative h-48 w-full md:h-auto md:aspect-square rounded-lg overflow-hidden flex items-center justify-center bg-muted">
           <Icon className="h-24 w-24 text-muted-foreground" />
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Course Content</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {hasTextbook ? (
                <Link
                  href={textbookLink}
                  className="block p-4 rounded-md transition-colors border hover:bg-accent/50"
                >
                  <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <BookText className="h-6 w-6 text-primary flex-shrink-0" />
                        <div>
                          <p className="font-medium leading-tight">
                            Official Student Textbook
                          </p>
                          <p className="text-sm text-muted-foreground">View the full PDF textbook for this course.</p>
                        </div>
                      </div>
                      <Button variant="secondary" size="sm">
                        Open Textbook
                      </Button>
                  </div>
                </Link>
            ) : (
                <div className="p-8 text-center text-muted-foreground rounded-md border border-dashed">
                    <p>No textbook is available for this course yet. We are working on adding more materials.</p>
                </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

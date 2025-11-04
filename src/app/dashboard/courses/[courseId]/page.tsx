import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookText, Calculator, FileText } from "lucide-react";
import { getCourseById, getAllCourses } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Course } from "@/lib/types";

export async function generateStaticParams() {
  const courses: Course[] = await getAllCourses();
  return courses.map((course) => ({
    courseId: course.id,
  }));
}

const subjectIcons: { [key: string]: React.ElementType } = {
  Mathematics: Calculator,
  Default: BookText,
};

interface PageProps {
  params: Promise<{ courseId: string }>;
}

export default async function CoursePage({ params }: PageProps) {
  // Await the params Promise
  const { courseId } = await params;

  const course = getCourseById(courseId);
  if (!course) {
    notFound();
  }

  const Icon = subjectIcons[course.category] || subjectIcons.Default;
  const hasTextbook =
    (course.title === "Mathematics" && course.grade === 8) ||
    (course.title === "Biology" && course.grade === 8);
  const textbookLink = `/dashboard/courses/${course.id}/textbook`;
  const hasModelExams = course.modelExams && course.modelExams.length > 0;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        <div id="course-header" className="md:col-span-2 space-y-3">
          <Badge variant="secondary">{course.category}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold font-headline">
            {course.title}
          </h1>
          <p className="text-md md:text-lg text-muted-foreground">
            {course.description}
          </p>
        </div>
        <div className="relative h-48 w-full md:h-auto md:aspect-square rounded-lg overflow-hidden flex items-center justify-center bg-muted">
          <Icon className="h-24 w-24 text-muted-foreground" />
        </div>
      </div>

      <Card id="course-content-card">
        <CardHeader>
          <CardTitle>Course Content</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {hasTextbook ? (
              <Link
                id="course-textbook-link"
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
                      <p className="text-sm text-muted-foreground">
                        View the full PDF textbook for this course.
                      </p>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm">
                    Open Textbook
                  </Button>
                </div>
              </Link>
            ) : (
              <div className="p-8 text-center text-muted-foreground rounded-md border border-dashed">
                <p>
                  No textbook is available for this course yet. We are working
                  on adding more materials.
                </p>
              </div>
            )}

            {hasModelExams && (
              <div id="course-model-exams-section" className="mt-6">
                <h3 className="text-lg font-semibold mb-2 ml-1">Model Exams</h3>
                <div className="space-y-2">
                  {course.modelExams?.map((exam) => (
                    <Link
                      key={exam.id}
                      href={`/dashboard/courses/${course.id}/exams/${exam.id}`}
                      className="block p-4 rounded-md transition-colors border hover:bg-accent/50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <FileText className="h-6 w-6 text-primary flex-shrink-0" />
                          <div>
                            <p className="font-medium leading-tight">
                              {exam.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Practice with this model exam to prepare.
                            </p>
                          </div>
                        </div>
                        <Button variant="secondary" size="sm">
                          View Exam
                        </Button>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
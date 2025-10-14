import Link from "next/link";
import type { Course } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface CourseCardProps {
  course: Course;
  progress?: number;
  role?: 'student' | 'teacher';
}

export function CourseCard({ course, progress, role = 'student' }: CourseCardProps) {
  const isTeacher = role === 'teacher';
  const firstLessonId = course.lessons && course.lessons.length > 0 ? course.lessons[0].id : null;
  
  // For students, link to the first lesson if it exists, otherwise link to the main course page.
  // For teachers, always link to the class management page.
  const linkHref = isTeacher
    ? `/teacher/classes/${course.id}`
    : firstLessonId
    ? `/dashboard/courses/${course.id}/${firstLessonId}`
    : `/dashboard/courses/${course.id}`;
  
  const getButtonText = () => {
    if (isTeacher) return 'View Class';
    if (progress !== undefined && progress > 0) return 'Continue Learning';
    return 'Start Course';
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <CardHeader className="p-4 pb-2 sm:p-6 sm:pb-2">
        <Badge variant="secondary" className="mb-2 w-fit">{course.category}</Badge>
        <CardTitle className="font-headline text-lg sm:text-xl leading-tight">
          <Link href={linkHref} className="hover:text-primary transition-colors">
            {course.title}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow p-4 pt-0 sm:p-6 sm:pt-0">
        <CardDescription>{course.description}</CardDescription>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 p-4 pt-0 sm:p-6 sm:pt-0">
        {progress !== undefined && !isTeacher && (
          <div className="w-full">
            <div className="flex justify-between text-sm text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} aria-label={`${progress}% complete`} />
          </div>
        )}
        <Button asChild className="w-full bg-primary hover:bg-primary/90 mt-auto">
          <Link href={linkHref}>
            {getButtonText()}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

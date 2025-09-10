import Link from "next/link";
import Image from "next/image";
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
  const linkHref = isTeacher ? `/teacher/classes/${course.id}` : `/dashboard/courses/${course.id}`;
  
  const getButtonText = () => {
    if (isTeacher) return 'View Class';
    if (progress !== undefined && progress > 0) return 'Continue Learning';
    return 'Start Course';
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-transform hover:scale-[1.02] hover:shadow-xl">
      <CardHeader className="p-0">
        <div className="relative h-40 w-full sm:h-48">
          <Image
            src={course.image}
            alt={course.title}
            layout="fill"
            objectFit="cover"
            data-ai-hint={`${course.category} course`}
          />
        </div>
        <div className="p-4 pb-2 sm:p-6 sm:pb-2">
          <Badge variant="secondary" className="mb-2">{course.category}</Badge>
          <CardTitle className="font-headline text-lg sm:text-xl leading-tight">
            <Link href={linkHref} className="hover:text-primary transition-colors">
              {course.title}
            </Link>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4 sm:p-6">
        <CardDescription>{course.description}</CardDescription>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 p-4 sm:p-6">
        {progress !== undefined && !isTeacher && (
          <div className="w-full">
            <div className="flex justify-between text-sm text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} aria-label={`${progress}% complete`} />
          </div>
        )}
        <Button asChild className="w-full bg-primary hover:bg-primary/90">
          <Link href={linkHref}>
            {getButtonText()}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

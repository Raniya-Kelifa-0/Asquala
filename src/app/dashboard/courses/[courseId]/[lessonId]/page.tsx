
import { notFound } from "next/navigation";
import { getCourseById, getLessonById } from "@/lib/data";
import LessonView from "@/components/lesson-view";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

export default function LessonPage({
  params,
}: {
  params: { courseId: string; lessonId: string };
}) {
  const course = getCourseById(params.courseId);
  if (!course) {
    notFound();
  }
  
  const lesson = getLessonById(course, params.lessonId);
  if (!lesson) {
    notFound();
  }

  return (
    <div className="space-y-6">
       <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard/courses">Courses</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
             <BreadcrumbLink href={`/dashboard/courses/${course.id}`}>{course.title}</BreadcrumbLink>
          </BreadcrumbItem>
           <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{lesson.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <LessonView course={course} lesson={lesson} />
    </div>
  );
}

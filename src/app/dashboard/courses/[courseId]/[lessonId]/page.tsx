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

export default async function LessonPage({ params }: { params: { courseId: string; lessonId: string } }) {
  const course = getCourseById(params.courseId);
  if (!course) {
    notFound();
  }
  
  // Even if the lesson isn't in the data, we proceed because content comes from the PDF
  const lesson = getLessonById(course, params.lessonId) || { id: params.lessonId, title: "Textbook" };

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
      <LessonView course={course} lesson={lesson} documentType="textbook" />
    </div>
  );
}

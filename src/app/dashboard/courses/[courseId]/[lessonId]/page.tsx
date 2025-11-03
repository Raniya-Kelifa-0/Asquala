
// app/dashboard/courses/[courseId]/[lessonId]/page.tsx

import { notFound } from "next/navigation";
import { getCourseById, getLessonById, getAllCourses } from "@/lib/data";
import LessonView from "@/components/lesson-view";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export async function generateStaticParams() {
  // Fetch all courses and lessons to generate all paths
  const courses = await getAllCourses();

  return courses.flatMap((course: { lessons: any[]; id: any; }) =>
    course.lessons.map((lesson: { id: any; }) => ({
      courseId: course.id,
      lessonId: lesson.id,
    }))
  );
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = await params;

  const course = getCourseById(courseId);
  if (!course) notFound();

  const lesson =
    getLessonById(course, lessonId) || { id: lessonId, title: "Textbook" };

    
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
            <BreadcrumbLink href={`/dashboard/courses/${course.id}`}>
              {course.title}
            </BreadcrumbLink>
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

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
} from "@/components/ui/breadcrumb";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  // ✅ Await the params (Next.js 15+ passes them as a Promise)
  const { courseId, lessonId } = await params;

  // ✅ Fetch the course first
  const course = getCourseById(courseId);
  if (!course) {
    notFound();
  }

  // ✅ Use the already awaited lessonId instead of params.lessonId
  // Proceed even if the lesson doesn't exist, since the content may come from a PDF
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

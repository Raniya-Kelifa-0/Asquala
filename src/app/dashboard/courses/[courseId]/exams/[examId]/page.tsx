import { notFound } from "next/navigation";
import { getCourseById, getAllCourses } from "@/lib/data";
import LessonView from "@/components/lesson-view";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { Lesson } from "@/lib/types";

export async function generateStaticParams() {
  const courses = await getAllCourses();

  return courses
    .filter(course => course.modelExams && course.modelExams.length > 0)
    .flatMap(course =>
      course.modelExams!.map(exam => ({
        courseId: course.id,
        examId: exam.id,
      }))
    );
}

export default async function ModelExamPage({
  params,
}: {
  params: Promise<{ courseId: string; examId: string }>;
}) {
  // Await the params
  const { courseId, examId } = await params;

  const course = getCourseById(courseId);
  if (!course) notFound();

  const exam = course.modelExams?.find((e) => e.id === examId);
  if (!exam) notFound();

  const examAsLesson: Lesson = {
    id: exam.id,
    title: exam.title,
  };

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
            <BreadcrumbPage>{exam.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <LessonView course={course} lesson={examAsLesson} documentType="exam" />
    </div>
  );
}

import { notFound } from "next/navigation";
import { getCourseById } from "@/lib/data";
import LessonView from "@/components/lesson-view";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import type { Lesson } from "@/lib/types";

export default async function ModelExamPage({ params }: { params: Promise<{ courseId: string; examId: string }> }) {
  const resolvedParams = await params;
  const course = getCourseById(resolvedParams.courseId);
  if (!course) {
    notFound();
  }
  
  const exam = course.modelExams?.find(e => e.id === resolvedParams.examId);
  if (!exam) {
    notFound();
  }

  // We adapt the exam to a "Lesson" type so we can reuse the LessonView component
  const examAsLesson: Lesson = {
      id: exam.id,
      title: exam.title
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
             <BreadcrumbLink href={`/dashboard/courses/${course.id}`}>{course.title}</BreadcrumbLink>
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

import { notFound } from 'next/navigation';
import { quizzes } from '@/lib/data';
import { QuizClient } from '@/components/quiz-client';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export async function generateStaticParams() {
  return quizzes.map((quiz) => ({
    quizId: quiz.id,
  }));
}

interface PageProps {
  params: Promise<{ quizId: string }>;
}

export default async function QuizPage({ params }: PageProps) {
  // Await the params Promise
  const { quizId } = await params;
  
  const quiz = quizzes.find((q) => q.id === quizId);

  if (!quiz) {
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
            <BreadcrumbLink href="/dashboard/quizzes">Quizzes</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{quiz.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <QuizClient quiz={quiz} />
    </div>
  );
}
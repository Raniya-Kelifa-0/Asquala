
"use client"
import Link from "next/link";
import { quizzes } from "@/lib/data";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Clock, HelpCircle, FileText } from "lucide-react";
import { format } from "date-fns";
import type { Quiz } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

const groupedQuizzes = quizzes.reduce((acc, quiz) => {
  if (!acc[quiz.quarter]) {
    acc[quiz.quarter] = {};
  }
  if (!acc[quiz.quarter][quiz.courseTitle]) {
    acc[quiz.quarter][quiz.courseTitle] = [];
  }
  acc[quiz.quarter][quiz.courseTitle].push(quiz);
  return acc;
}, {} as Record<string, Record<string, Quiz[]>>);

export default function QuizzesPage() {
  
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Quizzes & Practice Tests</h1>
        <p className="text-muted-foreground">
          Here are your upcoming quizzes and practice tests, organized by quarter.
        </p>
      </div>

      <Accordion type="multiple" defaultValue={Object.keys(groupedQuizzes)} className="w-full space-y-4">
        {Object.entries(groupedQuizzes).map(([quarter, subjects]) => (
          <AccordionItem value={quarter} key={quarter} className="border-none">
             <Card>
                <AccordionTrigger className="p-6 hover:no-underline">
                    <div className="text-left">
                        <h2 className="text-2xl font-semibold font-headline">{quarter}</h2>
                        <p className="text-sm text-muted-foreground">Click to view tests for this quarter.</p>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  {Object.keys(subjects).length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {Object.entries(subjects).map(([subject, tests]) => (
                        <Card key={subject}>
                            <CardHeader>
                                <CardTitle>{subject}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {tests.map((quiz) => (
                                    <div key={quiz.id} className="p-4 rounded-md border bg-muted/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                 <Badge variant={quiz.type === 'Quiz' ? 'default' : 'secondary'}>{quiz.type}</Badge>
                                                 <h4 className="font-semibold">{quiz.title}</h4>
                                            </div>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                                <div className="flex items-center">
                                                    <HelpCircle className="mr-1.5 h-3 w-3" />
                                                    <span>{quiz.questions.length} questions</span>
                                                </div>
                                                <div className="flex items-center">
                                                    <Clock className="mr-1.5 h-3 w-3" />
                                                    <span>Due by {format(quiz.dueDate, 'PPP')}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button size="sm" className="w-full sm:w-auto" asChild>
                                          <Link href={`/dashboard/quizzes/${quiz.id}`}>Start</Link>
                                        </Button>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 text-muted-foreground">
                      <p>No quizzes or practice exams yet for this quarter.</p>
                    </div>
                  )}
                </AccordionContent>
            </Card>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

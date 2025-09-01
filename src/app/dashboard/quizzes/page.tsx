"use client"
import { quizzes } from "@/lib/data";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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

export default function QuizzesPage() {
  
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
                    <div className="space-y-6">
                    {Object.entries(subjects).map(([subject, tests]) => (
                        <div key={subject}>
                            <h3 className="font-semibold mb-4 text-lg border-b pb-2">{subject}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {tests.map((quiz) => (
                                    <Card key={quiz.id} className="flex flex-col">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <FileText className="text-primary h-5 w-5" />
                                                {quiz.title}
                                            </CardTitle>
                                            <CardDescription>
                                                 <Badge variant={quiz.type === 'Quiz' ? 'default' : 'secondary'}>{quiz.type}</Badge>
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex-grow space-y-2">
                                            <div className="flex items-center text-sm text-muted-foreground">
                                                <HelpCircle className="mr-2 h-4 w-4" />
                                                <span>{quiz.questions} questions</span>
                                            </div>
                                            <div className="flex items-center text-sm text-muted-foreground">
                                                <Clock className="mr-2 h-4 w-4" />
                                                <span>Due by {format(quiz.dueDate, 'PPP')}</span>
                                            </div>
                                        </CardContent>
                                        <CardFooter>
                                            <Button className="w-full">Start {quiz.type}</Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                    </div>
                </AccordionContent>
            </Card>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

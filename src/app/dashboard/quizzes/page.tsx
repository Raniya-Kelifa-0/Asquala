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
import { Clock, HelpCircle } from "lucide-react";
import { format } from "date-fns";

export default function QuizzesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Quizzes</h1>
        <p className="text-muted-foreground">
          Here are your upcoming quizzes and exams. Good luck!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz) => (
          <Card key={quiz.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{quiz.title}</CardTitle>
              <CardDescription>{quiz.courseTitle}</CardDescription>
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
              <Button className="w-full">Start Quiz</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}


'use client';

import { useState } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { quizzes } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import Confetti from 'react-dom-confetti';

export default function QuizPage({ params }: { params: { quizId: string } }) {
  const router = useRouter();
  const quiz = quizzes.find((q) => q.id === params.quizId);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isFinished, setIsFinished] = useState(false);

  if (!quiz) {
    notFound();
  }

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setIsFinished(true);
    }
  };

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  
  const score = quiz.questions.reduce((acc, question) => {
    return selectedAnswers[question.id] === question.correctAnswer ? acc + 1 : acc;
  }, 0);
  const percentage = (score / quiz.questions.length) * 100;


  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
        <Confetti active={isFinished} config={{
          angle: 90,
          spread: 360,
          startVelocity: 40,
          elementCount: 100,
          decay: 0.9,
        }}/>
        <Card className="w-full max-w-2xl text-center shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold font-headline">Quiz Completed!</CardTitle>
            <CardDescription>You have completed the "{quiz.title}". Here are your results.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex justify-around items-center">
                 <div>
                    <p className="text-lg font-semibold">Your Score</p>
                    <p className="text-5xl font-bold text-primary">{percentage.toFixed(0)}%</p>
                 </div>
                 <div>
                     <p className="text-lg font-semibold">Correct Answers</p>
                     <p className="text-5xl font-bold">{score} / {quiz.questions.length}</p>
                 </div>
             </div>
             <div className="text-left pt-4">
                 <h3 className="font-semibold mb-2">Review Your Answers:</h3>
                 <ul className="space-y-2">
                     {quiz.questions.map(q => (
                         <li key={q.id} className="flex items-center gap-2 p-2 border rounded-md">
                             {selectedAnswers[q.id] === q.correctAnswer ? (
                                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                             ) : (
                                <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                             )}
                             <span className="flex-grow">{q.questionText}</span>
                             <span className="text-xs text-muted-foreground">Your answer: {selectedAnswers[q.id]}</span>
                         </li>
                     ))}
                 </ul>
             </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={() => router.push('/dashboard/quizzes')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Quizzes
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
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
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <Progress value={progress} className="mb-4" />
          <CardTitle>
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </CardTitle>
          <CardDescription className="text-lg pt-2">{currentQuestion.questionText}</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={selectedAnswers[currentQuestion.id] || ''}
            onValueChange={(value) => handleAnswerSelect(currentQuestion.id, value)}
            className="space-y-2"
          >
            {currentQuestion.options.map((option, index) => (
              <Label
                key={index}
                className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted cursor-pointer has-[:checked]:bg-accent"
              >
                <RadioGroupItem value={option} id={`option-${index}`} />
                <span>{option}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleNext}
            disabled={!selectedAnswers[currentQuestion.id]}
            className="w-full"
          >
            {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}


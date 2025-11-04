
'use client';

import { useState, useEffect } from 'react';
import { notFound, useRouter, useParams } from 'next/navigation';
import { quizzes } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, ArrowLeft, Bot, EllipsisVertical, TimerIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Confetti } from '@/components/ui/confetti';
import { useToast } from '@/hooks/use-toast';
import { generateExplanation } from '@/ai/flows/explanation-flow';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export async function generateStaticParams() {
  return quizzes.map((quiz) => ({
    quizId: quiz.id,
  }));
}

const QuizResult = ({ quiz, selectedAnswers, onRestart }: { quiz: any, selectedAnswers: Record<string, string>, onRestart: () => void }) => {
  const router = useRouter();
  const [explanation, setExplanation] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [explanationQuestion, setExplanationQuestion] = useState<any | null>(null);
  const { toast } = useToast();

  const handleAskAI = async (question: any) => {
    setExplanationQuestion(question);
    setIsGenerating(true);
    setExplanation('');

    try {
      const result = await generateExplanation({
        lessonContent: `Question: "${question.questionText}"\nOptions: ${question.options.join(', ')}\nCorrect Answer: ${question.correctAnswer}`,
        studentGrade: 'Grade 8', // This should be dynamic in a real app
        question: `Why is the answer to "${question.questionText}" not "${selectedAnswers[question.id]}" but rather "${question.correctAnswer}"? Explain it to me like I'm a student.`,
      });
      setExplanation(result.explanation);
    } catch (error) {
      toast({
        title: 'Error generating explanation',
        description: 'Could not connect to the AI service.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };


  const score = quiz.questions.reduce((acc: number, question: any) => {
    return selectedAnswers[question.id] === question.correctAnswer ? acc + 1 : acc;
  }, 0);
  const percentage = (score / quiz.questions.length) * 100;

  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
        {percentage >= 80 && <Confetti />}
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
                 <ScrollArea className="h-64 pr-4">
                    <ul className="space-y-2">
                        {quiz.questions.map((q: any) => (
                            <li key={q.id} className="flex items-center gap-2 p-2 border rounded-md">
                                {selectedAnswers[q.id] === q.correctAnswer ? (
                                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                                ) : (
                                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                                )}
                                <span className="flex-grow">{q.questionText}</span>
                                {selectedAnswers[q.id] !== q.correctAnswer && (
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <EllipsisVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                      <DropdownMenuItem onSelect={() => handleAskAI(q)}>
                                        <Bot className="mr-2 h-4 w-4" />
                                        Ask AI to Explain
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                )}
                            </li>
                        ))}
                    </ul>
                 </ScrollArea>
             </div>
          </CardContent>
          <CardFooter className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => router.push('/dashboard/quizzes')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Quizzes
            </Button>
            <Button onClick={onRestart}>Try Again</Button>
          </CardFooter>
        </Card>
      </div>

       <Dialog open={!!explanationQuestion} onOpenChange={() => setExplanationQuestion(null)}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>AI Explanation</DialogTitle>
            <DialogDescription>
              Here's an explanation for the question: "{explanationQuestion?.questionText}"
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] p-4 bg-muted rounded-md">
            {isGenerating ? (
              <div className="flex items-center gap-3">
                 <Avatar className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center">
                    <Bot className="w-5 h-5"/>
                </Avatar>
                <p>Generating explanation...</p>
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: explanation.replace(/\n/g, '<br />') }} />
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};


const Timer = ({ duration, onTimeUp }: { duration: number, onTimeUp: () => void }) => {
    const [timeLeft, setTimeLeft] = useState(duration);

    useEffect(() => {
        if (timeLeft <= 0) {
            onTimeUp();
            return;
        }

        const intervalId = setInterval(() => {
            setTimeLeft(prevTime => prevTime - 1);
        }, 1000);

        return () => clearInterval(intervalId);
    }, [timeLeft, onTimeUp]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="flex items-center gap-2 font-medium text-muted-foreground">
            <TimerIcon className="h-5 w-5" />
            <span>
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
        </div>
    );
};


export default function QuizPage() {
  const router = useRouter();
  const params = useParams();
  const quizId = params.quizId as string;
  const quiz = quizzes.find((q) => q.id === quizId);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const finishQuiz = () => {
    setIsFinished(true);
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz!.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      finishQuiz();
    }
  };
  
  const handleRestart = () => {
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setIsFinished(false);
  };

  if (!quiz) {
    notFound();
  }

  if (quiz.questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <CardTitle>Quiz Not Available</CardTitle>
            <CardDescription>This quiz is still being prepared. Please check back later.</CardDescription>
          </CardHeader>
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

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  const quizDuration = quiz.questions.length * 45; // 45 seconds per question

  if (!isClient) {
    return null; // or a loading skeleton
  }

  if (isFinished) {
    return <QuizResult quiz={quiz} selectedAnswers={selectedAnswers} onRestart={handleRestart} />;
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
          <div className="flex justify-between items-center mb-4">
            <Progress value={progress} className="w-full" />
            <Timer duration={quizDuration} onTimeUp={finishQuiz} />
          </div>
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

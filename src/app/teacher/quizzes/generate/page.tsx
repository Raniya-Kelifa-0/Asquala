'use client';

import { useState, useTransition } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { generateQuiz } from '@/lib/actions';
import type { GenerateQuizOutput, GenerateQuizInput } from '@/ai/flows/quiz-flow';
import { Loader2, Wand2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type QuizType = GenerateQuizInput['quizType'];

const quizTypes: QuizType[] = [
    'Multiple Choice',
    'True / False',
    'Short Answer',
    'Fill in the Blank',
    'Matching',
    'Mixed',
];

const QuizDisplay = ({ quiz }: { quiz: GenerateQuizOutput }) => {
    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-center">{quiz.title}</h2>
            {quiz.questions.map((q, index) => {
                const questionNumber = index + 1;
                if (q.type === 'mcq') {
                    return (
                        <div key={index} className="space-y-2">
                            <p className="font-semibold">{questionNumber}. {q.question}</p>
                            <ul className="space-y-1 pl-4">
                                {q.options.map((option, i) => (
                                    <li key={i} className={`text-sm ${option === q.answer ? 'text-green-600 font-bold' : 'text-muted-foreground'}`}>
                                        {option === q.answer ? '✓' : '•'} {option}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    );
                }
                if (q.type === 'true_false') {
                    return (
                        <div key={index} className="space-y-2">
                            <p className="font-semibold">{questionNumber}. {q.question}</p>
                            <p className="pl-4 text-sm text-green-600 font-bold">✓ Correct Answer: {String(q.answer)}</p>
                        </div>
                    );
                }
                if (q.type === 'short_answer') {
                    return (
                        <div key={index} className="space-y-2">
                            <p className="font-semibold">{questionNumber}. {q.question}</p>
                            <p className="pl-4 text-sm text-green-600 font-bold">✓ Answer: {q.answer}</p>
                        </div>
                    );
                }
                if (q.type === 'fill_blank') {
                    return (
                        <div key={index} className="space-y-2">
                            <p className="font-semibold">{questionNumber}. {q.question.replace('____', '______')}</p>
                            <p className="pl-4 text-sm text-green-600 font-bold">✓ Answer: {q.answer}</p>
                        </div>
                    );
                }
                if (q.type === 'matching') {
                    return (
                        <div key={index} className="space-y-2">
                           <p className="font-semibold">{questionNumber}. {q.prompt}</p>
                           <div className="grid grid-cols-2 gap-4 pl-4">
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground">Terms</h4>
                                    <ul className="list-disc pl-5">
                                        {q.terms.map(term => <li key={term} className="text-sm">{term}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground">Definitions</h4>
                                    <ul className="list-decimal pl-5">
                                        {q.definitions.map(def => <li key={def} className="text-sm">{def}</li>)}
                                    </ul>
                                </div>
                           </div>
                           <div className="pl-4">
                             <h4 className="font-medium text-sm text-green-600">✓ Answers:</h4>
                             <ul className="list-disc pl-5">
                                {Object.entries(q.answers).map(([term, definition]) => (
                                    <li key={term} className="text-sm text-green-600"><b>{term}:</b> {definition}</li>
                                ))}
                             </ul>
                           </div>
                        </div>
                    )
                }
                return null;
            })}
        </div>
    );
};


export default function GenerateQuizPage() {
  const [textContent, setTextContent] = useState('');
  const [quizType, setQuizType] = useState<QuizType>('Multiple Choice');
  const [generatedQuiz, setGeneratedQuiz] = useState<GenerateQuizOutput | null>(null);
  const [isGenerating, startGenerationTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setGeneratedQuiz(null);

    startGenerationTransition(async () => {
      const quiz = await generateQuiz({ content: textContent, quizType: quizType, numQuestions: 5 });
      setGeneratedQuiz(quiz);
    });
  };
  
  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-bold font-headline">AI Quiz Generator</h1>
        <p className="text-muted-foreground">
          Create engaging quizzes from any text content in seconds.
        </p>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card>
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Quiz Configuration</CardTitle>
              <CardDescription>
                Paste the content and choose the type of quiz you want to create.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                  <Label htmlFor="quiz-type">Question Type</Label>
                  <Select value={quizType} onValueChange={(value) => setQuizType(value as QuizType)}>
                      <SelectTrigger id="quiz-type">
                          <SelectValue placeholder="Select a question type" />
                      </SelectTrigger>
                      <SelectContent>
                          {quizTypes.map((type) => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="text-content">Text Content</Label>
                <Textarea
                  id="text-content"
                  placeholder="Paste your lesson summary, article, or any text here..."
                  className="min-h-[300px]"
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  required
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isGenerating || !textContent.trim()}>
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Generate Quiz
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card className="sticky top-24">
            <CardHeader>
                <CardTitle>Generated Quiz</CardTitle>
                <CardDescription>
                Review the AI-generated quiz below.
                </CardDescription>
            </CardHeader>
             <CardContent className="min-h-[350px] max-h-[60vh] overflow-y-auto">
                 {isGenerating ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                    ) : generatedQuiz ? (
                       <QuizDisplay quiz={generatedQuiz} />
                    ) : (
                    <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                        <p>Your generated quiz will appear here.</p>
                    </div>
                )}
             </CardContent>
             {generatedQuiz && (
                <CardFooter>
                    <Button variant="secondary" className="w-full">Save Quiz</Button>
                </CardFooter>
             )}
        </Card>
      </div>
    </div>
  )
}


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
import { type GenerateQuizOutput } from './schema';
import { Loader2, Wand2, Upload } from 'lucide-react';
import { MultiSelect } from '@/components/ui/multi-select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const quizTypes = [
    { value: 'Multiple Choice', label: 'Multiple Choice' },
    { value: 'True / False', label: 'True / False' },
    { value: 'Short Answer', label: 'Short Answer' },
    { value: 'Fill in the Blank', label: 'Fill in the Blank' },
    { value: 'Matching', label: 'Matching' },
    { value: 'Mixed', label: 'Mixed' },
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
                                {q.answers.map((answer) => (
                                    <li key={answer.term} className="text-sm text-green-600"><b>{answer.term}:</b> {answer.definition}</li>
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
  const [quizTitle, setQuizTitle] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [selectedQuizTypes, setSelectedQuizTypes] = useState<string[]>(['Multiple Choice']);
  const [specifications, setSpecifications] = useState('');
  const [generatedQuiz, setGeneratedQuiz] = useState<GenerateQuizOutput | null>(null);
  const [isGenerating, startGenerationTransition] = useTransition();
  const [fileName, setFileName] = useState('');
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setTextContent(text);
        toast({
          title: "File Loaded",
          description: `Successfully loaded content from ${file.name}.`
        })
      };
      reader.onerror = () => {
        toast({
          title: "File Error",
          description: `Could not read the file ${file.name}.`,
          variant: "destructive"
        })
      }
      reader.readAsText(file);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setGeneratedQuiz(null);

    startGenerationTransition(async () => {
      const quiz = await generateQuiz({ 
          title: quizTitle,
          content: textContent, 
          quizType: selectedQuizTypes, 
          numQuestions: numQuestions,
          specifications: specifications,
      });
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
                Customize your quiz and provide the source content.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                  <Label htmlFor="quiz-title">Quiz Title</Label>
                  <Input 
                    id="quiz-title"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="e.g., Chapter 1: The Renaissance"
                    required
                  />
              </div>
               <div className="space-y-2">
                    <Label htmlFor="num-questions">Number of Questions</Label>
                    <Input
                        id="num-questions"
                        type="number"
                        value={numQuestions}
                        onChange={(e) => setNumQuestions(Number(e.target.value))}
                        min={1}
                        max={100}
                        className="w-24"
                    />
               </div>
              <div className="space-y-2">
                  <Label htmlFor="quiz-type">Question Type(s)</Label>
                  <MultiSelect
                    options={quizTypes}
                    selected={selectedQuizTypes}
                    onChange={setSelectedQuizTypes}
                    placeholder="Select question types..."
                  />
              </div>
               <div className="space-y-2">
                <Label htmlFor="specifications">Additional Instructions (Optional)</Label>
                <Textarea
                  id="specifications"
                  placeholder="e.g., Focus on calculation problems, or test knowledge on the differences between planets..."
                  className="min-h-[100px]"
                  value={specifications}
                  onChange={(e) => setSpecifications(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="text-content">Source Content</Label>
                <Textarea
                  id="text-content"
                  placeholder="Paste your lesson summary, article, or any text here..."
                  className="min-h-[250px]"
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                />
                 <div className="text-center text-sm text-muted-foreground my-2">OR</div>
                 <div className="flex items-center justify-center">
                    <Label htmlFor="file-upload" className="w-full">
                        <div className="flex items-center justify-center w-full px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted">
                            <Upload className="h-5 w-5 text-muted-foreground mr-2" />
                            <span className="text-sm font-medium text-muted-foreground">
                                {fileName || 'Upload a document (.txt, .md)'}
                            </span>
                        </div>
                        <Input id="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".txt,.md,.pdf" />
                    </Label>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isGenerating || !textContent.trim() || selectedQuizTypes.length === 0}>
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

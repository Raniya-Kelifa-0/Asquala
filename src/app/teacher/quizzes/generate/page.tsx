
'use client';

import { useState, useTransition, useEffect } from 'react';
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
import { type GenerateQuizOutput, type AnyQuestion, GenerateQuizInputSchema, type GenerateQuizInput } from './schema';
import { Loader2, Wand2, Upload, Trash2 } from 'lucide-react';
import { MultiSelect } from '@/components/ui/multi-select';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { AssignQuizDialog } from '@/components/assign-quiz-dialog';
import { z } from 'zod';

const quizTypes = [
    { value: 'Multiple Choice', label: 'Multiple Choice' },
    { value: 'True / False', label: 'True / False' },
    { value: 'Short Answer', label: 'Short Answer' },
    { value: 'Fill in the Blank', label: 'Fill in the Blank' },
    { value: 'Matching', label: 'Matching' },
    { value: 'Mixed', label: 'Mixed' },
];

const QuizTypeEnum = z.enum([
    'Multiple Choice',
    'True / False',
    'Short Answer',
    'Fill in the Blank',
    'Matching',
    'Mixed',
]);

type QuizType = z.infer<typeof QuizTypeEnum>;

const EditableQuizDisplay = ({ quiz, setQuiz }: { quiz: GenerateQuizOutput, setQuiz: (quiz: GenerateQuizOutput) => void }) => {

    const handleQuestionChange = <T extends AnyQuestion, K extends keyof T>(
      index: number,
      field: K,
      value: T[K]
    ) => {
      const newQuestions = [...quiz.questions];
      const questionToUpdate = { ...newQuestions[index] };
      
      // The `as any` is safe here because we are dynamically handling properties
      // of a discriminated union. The calling context ensures the `field` and `value`
      // are correct for the specific question type.
      (questionToUpdate as any)[field] = value;

      newQuestions[index] = questionToUpdate;
      setQuiz({ ...quiz, questions: newQuestions });
    };

    const handleOptionChange = (qIndex: number, oIndex: number, value: string) => {
        const newQuestions = [...quiz.questions] as any[];
        if (newQuestions[qIndex].type === 'mcq') {
            newQuestions[qIndex].options[oIndex] = value;
            setQuiz({ ...quiz, questions: newQuestions });
        }
    };
    
    const handleMatchingTermChange = (qIndex: number, termIndex: number, value: string) => {
        const newQuestions = [...quiz.questions] as any[];
        if (newQuestions[qIndex].type === 'matching') {
            newQuestions[qIndex].terms[termIndex] = value;
            setQuiz({ ...quiz, questions: newQuestions });
        }
    };
    
    const handleMatchingDefinitionChange = (qIndex: number, defIndex: number, value: string) => {
        const newQuestions = [...quiz.questions] as any[];
        if (newQuestions[qIndex].type === 'matching') {
            newQuestions[qIndex].definitions[defIndex] = value;
            setQuiz({ ...quiz, questions: newQuestions });
        }
    };

    const removeQuestion = (index: number) => {
        const newQuestions = quiz.questions.filter((_, i) => i !== index);
        setQuiz({ ...quiz, questions: newQuestions });
    };

    return (
        <div className="space-y-6">
            <Input 
                className="text-xl font-bold text-center h-auto p-2"
                value={quiz.title}
                onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
            />
            {quiz.questions.map((q, index) => (
                <Card key={index} className="p-4 bg-muted/50 relative">
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeQuestion(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    <div className="space-y-2">
                        {q.type === 'matching' ? (
                          <>
                            <Label>Question {index + 1}: Matching Prompt</Label>
                            <Textarea value={q.prompt} onChange={(e) => handleQuestionChange(index, 'prompt', e.target.value)} />
                          </>
                        ) : (
                          <>
                            <Label>Question {index + 1}</Label>
                            <Textarea value={q.question} onChange={(e) => handleQuestionChange(index, 'question', e.target.value)} />
                          </>
                        )}


                        {q.type === 'mcq' && (
                            <div className="space-y-2 pt-2">
                                <Label>Options & Answer</Label>
                                {q.options.map((option, i) => (
                                    <div key={i} className="flex items-center gap-2">
                                        <Input value={option} onChange={e => handleOptionChange(index, i, e.target.value)} />
                                        <input 
                                            type="radio"
                                            name={`answer-${index}`}
                                            checked={option === q.answer}
                                            onChange={() => handleQuestionChange(index, 'answer', option)}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                        {(q.type === 'true_false' || q.type === 'short_answer' || q.type === 'fill_blank') && (
                            <div className="space-y-2 pt-2">
                                <Label>Correct Answer</Label>
                                {q.type === 'true_false' ? (
                                    <select 
                                        className="w-full p-2 border rounded-md"
                                        value={String(q.answer)} 
                                        onChange={e => handleQuestionChange(index, 'answer', e.target.value === 'true')}>
                                        <option value="true">True</option>
                                        <option value="false">False</option>
                                    </select>
                                ) : (
                                    <Input value={q.answer} onChange={e => handleQuestionChange(index, 'answer', e.target.value)} />
                                )}
                            </div>
                        )}
                        {q.type === 'matching' && (
                             <div className="grid grid-cols-2 gap-4 pt-2">
                                <div className="space-y-2">
                                    <Label>Terms</Label>
                                    {q.terms.map((term, i) => (
                                        <Input key={i} value={term} onChange={(e) => handleMatchingTermChange(index, i, e.target.value)} />
                                    ))}
                                </div>
                                <div className="space-y-2">
                                    <Label>Definitions</Label>
                                     {q.definitions.map((def, i) => (
                                        <Input key={i} value={def} onChange={(e) => handleMatchingDefinitionChange(index, i, e.target.value)} />
                                    ))}
                                </div>
                             </div>
                        )}
                    </div>
                </Card>
            ))}
        </div>
    );
};


export default function GenerateQuizPage() {
  const [textContent, setTextContent] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [selectedQuizTypes, setSelectedQuizTypes] = useState<QuizType[]>(['Multiple Choice']);
  const [specifications, setSpecifications] = useState('');
  const [generatedQuiz, setGeneratedQuiz] = useState<GenerateQuizOutput | null>(null);
  const [isGenerating, startGenerationTransition] = useTransition();
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const { toast } = useToast();
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsFileLoading(true);

    if (file.type === 'application/pdf') {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch('/api/parse-pdf', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to parse PDF');
        }

        const data = await response.json();
        setTextContent(data.text);
        toast({
          title: 'PDF Loaded Successfully',
          description: `Extracted text from ${file.name}.`,
        });
      } catch (error: any) {
        toast({
          title: 'PDF Parsing Failed',
          description: error.message,
          variant: 'destructive',
        });
      } finally {
        setIsFileLoading(false);
      }
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setTextContent(text);
        toast({
          title: 'File Loaded',
          description: `Successfully loaded content from ${file.name}.`,
        });
        setIsFileLoading(false);
      };
      reader.onerror = () => {
        toast({
          title: 'File Error',
          description: `Could not read the file ${file.name}.`,
          variant: 'destructive',
        });
        setIsFileLoading(false);
      };
      reader.readAsText(file);
    }
     // Reset file input to allow uploading the same file again
    event.target.value = '';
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
        <Card id="quiz-config-card">
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Quiz Configuration</CardTitle>
              <CardDescription>
                Customize your quiz and provide the source content.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div id="quiz-settings-section" className="space-y-4">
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
                      onChange={(value) => setSelectedQuizTypes(value as QuizType[])}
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
              </div>
              <div id="quiz-content-section" className="space-y-2">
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
                            {isFileLoading ? (
                                <Loader2 className="h-5 w-5 text-muted-foreground mr-2 animate-spin" />
                            ) : (
                                <Upload className="h-5 w-5 text-muted-foreground mr-2" />
                            )}
                            <span className="text-sm font-medium text-muted-foreground">
                                {fileName || 'Upload a document (.txt, .md, .pdf)'}
                            </span>
                        </div>
                        <Input id="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".txt,.md,.pdf" disabled={isFileLoading} />
                    </Label>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button id="generate-quiz-button" type="submit" disabled={isGenerating || isFileLoading || !textContent.trim() || selectedQuizTypes.length === 0}>
                {isGenerating || isFileLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                {isGenerating ? 'Generating...' : (isFileLoading ? 'Loading File...' : 'Generate Quiz')}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card id="quiz-output-card" className="sticky top-24">
            <CardHeader>
                <CardTitle>Generated Quiz</CardTitle>
                <CardDescription>
                Review and edit the AI-generated quiz below before assigning it.
                </CardDescription>
            </CardHeader>
             <CardContent className="min-h-[350px] max-h-[60vh] overflow-y-auto">
                 {isGenerating ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                    ) : generatedQuiz ? (
                       <EditableQuizDisplay quiz={generatedQuiz} setQuiz={setGeneratedQuiz} />
                    ) : (
                    <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                        <p>Your generated quiz will appear here.</p>
                    </div>
                )}
             </CardContent>
             {generatedQuiz && (
                <CardFooter>
                    <Button className="w-full" onClick={() => setIsAssignDialogOpen(true)}>Assign Quiz</Button>
                </CardFooter>
             )}
        </Card>
      </div>

      {generatedQuiz && (
        <AssignQuizDialog
          open={isAssignDialogOpen}
          onOpenChange={setIsAssignDialogOpen}
          quiz={generatedQuiz}
        />
      )}
    </div>
  )
}

    
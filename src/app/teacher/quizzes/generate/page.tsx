"use client";

import { useState, useTransition } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateQuiz } from "@/lib/actions";
import type { GenerateQuizOutput } from "@/ai/flows/quiz-flow";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function GenerateQuizPage() {
  const [textContent, setTextContent] = useState("");
  const [generatedQuiz, setGeneratedQuiz] = useState<GenerateQuizOutput | null>(null);
  const [isGenerating, startGenerationTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setGeneratedQuiz(null);

    startGenerationTransition(async () => {
      const quiz = await generateQuiz({ content: textContent, numQuestions: 5 });
      setGeneratedQuiz(quiz);
    });
  };
  
  return (
    <div className="space-y-8">
       <div>
        <h1 className="text-3xl font-bold font-headline">AI Quiz Generator</h1>
        <p className="text-muted-foreground">
          Create engaging multiple-choice quizzes from any text content in seconds.
        </p>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card>
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Quiz Content</CardTitle>
              <CardDescription>
                Paste the text content you want to create a quiz from.
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-center">{generatedQuiz.title}</h2>
                        {generatedQuiz.questions.map((q, index) => (
                            <div key={index} className="space-y-2">
                                <p className="font-semibold">{index + 1}. {q.question}</p>
                                <ul className="space-y-1 pl-4">
                                {q.options.map((option, i) => (
                                    <li key={i} className={`text-sm ${option === q.answer ? 'text-green-600 font-bold' : 'text-muted-foreground'}`}>
                                        {option === q.answer ? '✓' : '•'} {option}
                                    </li>
                                ))}
                                </ul>
                            </div>
                        ))}
                    </div>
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

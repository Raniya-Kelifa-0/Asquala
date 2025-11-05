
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
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";
// import { generateFeedback } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";

export default function AIFeedbackPage() {
  const [assignmentTopic, setAssignmentTopic] = useState("");
  const [studentSubmission, setStudentSubmission] = useState("");
  const [generatedFeedback, setGeneratedFeedback] = useState("");
  const [isGenerating, startGenerationTransition] = useTransition();
  const [isCopied, setIsCopied] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setGeneratedFeedback("");

    startGenerationTransition(async () => {
      // const feedback = await generateFeedback({
      //   topic: assignmentTopic,
      //   submission: studentSubmission,
      // });
      toast({
        title: "AI Feature Disabled",
        description: "AI feedback generation is not available in the static export version.",
        variant: 'destructive'
      })
      const feedback = "AI feedback generation is currently disabled for this version of the app."
      setGeneratedFeedback(feedback);
    });
  };

  const handleCopy = () => {
    if (generatedFeedback) {
      navigator.clipboard.writeText(generatedFeedback);
      toast({
        title: "Feedback Copied!",
        description: "The generated feedback is now in your clipboard.",
      });
      setIsCopied(true);
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">AI Feedback Generator</h1>
        <p className="text-muted-foreground">
          Generate constructive, personalized feedback for student submissions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Card>
          <form onSubmit={handleSubmit}>
            <CardHeader>
              <CardTitle>Submission Details</CardTitle>
              <CardDescription>
                Provide the context and content for the feedback.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="assignment-topic">Assignment Topic</Label>
                <Input
                  id="assignment-topic"
                  placeholder="e.g., Essay on the Renaissance"
                  value={assignmentTopic}
                  onChange={(e) => setAssignmentTopic(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-submission">Student Submission</Label>
                <Textarea
                  id="student-submission"
                  placeholder="Paste the student's full text here..."
                  className="min-h-[200px]"
                  value={studentSubmission}
                  onChange={(e) => setStudentSubmission(e.target.value)}
                  required
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isGenerating}>
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate Feedback
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card className="sticky top-24">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
                <CardTitle>Generated Feedback</CardTitle>
                <CardDescription>
                Review and use the AI-generated feedback below.
                </CardDescription>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
              disabled={!generatedFeedback || isCopied}
            >
              {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              <span className="sr-only">Copy Feedback</span>
            </Button>
          </CardHeader>
          <CardContent className="min-h-[250px]">
            {isGenerating ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : generatedFeedback ? (
              <div className="p-4 bg-secondary rounded-md whitespace-pre-wrap text-sm">
                {generatedFeedback}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                <p>Feedback will appear here once generated.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

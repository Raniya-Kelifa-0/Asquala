
'use client';

import { useState, useTransition, useEffect } from 'react';
import { Sparkles, Loader2, BookOpen, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Lesson, Course, User } from '@/lib/types';
import { generateExplanation } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from './ui/card';

interface LessonViewProps {
  course: Course;
  lesson: Lesson;
}

export default function LessonView({ course, lesson }: LessonViewProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [dialogContent, setDialogContent] = useState<string | null>(null);
  const [dialogTitle, setDialogTitle] = useState('');
  const [isGenerating, startGenerationTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('authToken');
      if (token) {
        try {
          const res = await fetch('/api/auth/session', { headers: { 'Authorization': `Bearer ${token}` } });
          if (res.ok) {
            const { user } = await res.json();
            setCurrentUser(user);
          }
        } catch (e) {
          console.error("Failed to fetch user session", e);
        }
      }
    };
    
    fetchUser();
  }, []);

  const handleExplain = () => {
    const selection = window.getSelection();
    const selectedText = selection ? selection.toString().trim() : '';

    if (!selectedText) {
      toast({
        title: "No Text Selected",
        description: "Please highlight the text you want an explanation for.",
        variant: "destructive"
      });
      return;
    }
    if (!currentUser?.grade) {
      alert("Could not determine student grade to provide an explanation.");
      return;
    }

    setDialogTitle(`AI Explanation for a ${currentUser.grade} Student`);
    setDialogContent(null);
    setIsDialogOpen(true);
    startGenerationTransition(async () => {
      const result = await generateExplanation({
        lessonContent: selectedText,
        studentGrade: currentUser.grade!,
      });
      setDialogContent(result);
    });
  };

  const textbookPath = `/textbooks/Grade 8_Mathematics_Textbook.pdf`;

  return (
    <div>
      <div className="grid md:grid-cols-[1fr] gap-8 items-start">

        <main className="bg-card p-4 sm:p-6 md:p-8 rounded-lg shadow-md">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 font-headline text-primary">
            {course.title}
          </h1>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2 font-headline flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-muted-foreground"/>Student Textbook
            </h2>
            <Card>
                <CardContent className="p-2">
                    <iframe
                        src={textbookPath}
                        className="w-full h-full aspect-[8.5/11] rounded-md"
                        title={`${course.title} Textbook`}
                    ></iframe>
                </CardContent>
            </Card>
             <p className="text-sm text-muted-foreground mt-2 text-center">
                Highlight any text in the PDF above, then click the AI Helper button to get an explanation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-4">
            <div className="flex items-center gap-4">
              <Button onClick={handleExplain} variant="default" size="lg" disabled={isGenerating || !currentUser}>
                {isGenerating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                )}
                AI Helper
              </Button>
            </div>
          </div>
        </main>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-headline">
                <Sparkles className="h-5 w-5 text-accent" />
                {dialogTitle}
              </DialogTitle>
              <DialogDescription>
                Here is an AI-generated explanation of the text you selected.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {isGenerating || !dialogContent ? (
                <div className="flex items-center justify-center h-32">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <ScrollArea className="max-h-[50vh]">
                    <div className="text-sm text-foreground whitespace-pre-wrap rounded-md bg-secondary p-4">
                        {dialogContent}
                    </div>
                </ScrollArea>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

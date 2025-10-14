'use client';

import { useState, useTransition, useEffect } from 'react';
import { Sparkles, Loader2, BookOpen, Volume2, ArrowLeft, ArrowRight } from 'lucide-react';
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

interface LessonViewProps {
  course: Course;
  lesson: Lesson;
}

export default function LessonView({ course, lesson }: LessonViewProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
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
    const pageContent = lesson.pages?.[currentPage];
    if (!pageContent) {
      toast({
        title: "No content on this page",
        description: "There is no text on the current page to explain.",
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
        lessonContent: pageContent,
        studentGrade: currentUser.grade!,
      });
      setDialogContent(result);
    });
  };

  const handleReadAloud = () => {
    const pageContent = lesson.pages?.[currentPage];
    if (!pageContent) {
      toast({ title: "No content on this page", variant: "destructive" });
      return;
    }
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(pageContent);
      window.speechSynthesis.cancel(); // Stop any previous speech
      window.speechSynthesis.speak(utterance);
    } else {
      toast({ title: "TTS Not Supported", description: "Your browser does not support the Web Speech API.", variant: "destructive"});
    }
  };

  const totalPages = lesson.pages?.length || 0;

  return (
    <div>
      <div className="grid md:grid-cols-[280px_1fr] gap-8 items-start">
        <aside className="hidden md:block">
          <div className="sticky top-24">
            <h3 className="text-lg font-semibold mb-4 font-headline">
              {course.title}
            </h3>
          </div>
        </aside>

        <main className="bg-card p-4 sm:p-6 md:p-8 rounded-lg shadow-md">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 font-headline text-primary">
            {lesson.title}
          </h1>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2 font-headline flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-muted-foreground"/>Textbook
            </h2>
            <div className="prose max-w-none text-foreground/90 p-6 border rounded-lg bg-muted/30 aspect-[8.5/11] flex flex-col">
              <ScrollArea className="flex-grow">
                <p className="whitespace-pre-wrap font-serif leading-relaxed">
                  {lesson.pages?.[currentPage] || "This page is empty."}
                </p>
              </ScrollArea>
              {totalPages > 0 && (
                <div className="flex justify-center items-center pt-4 mt-auto border-t">
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage + 1} of {totalPages}
                  </span>
                </div>
              )}
            </div>
             <p className="text-sm text-muted-foreground mt-2 text-center">Use the AI tools to get help with the content on the current page.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 0}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Previous
              </Button>
              <Button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage >= totalPages - 1}>
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-4">
              <Button onClick={handleReadAloud} variant="outline" size="lg">
                <Volume2 className="mr-2 h-4 w-4" /> Read Page
              </Button>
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
                Here is an AI-generated explanation of the text on the current page.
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

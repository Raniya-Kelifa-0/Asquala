'use client';

import { useState, useTransition, useEffect } from 'react';
import { CheckCircle, Sparkles, Loader2, Menu, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Lesson, Course, User } from '@/lib/types';
import { summarizeLesson, generateExplanation } from '@/lib/actions';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LessonViewProps {
  course: Course;
  lesson: Lesson;
  initialCompleted: boolean;
}

function LessonSidebarNav({ course, currentLessonId }: { course: Course, currentLessonId: string }) {
  return (
    <nav className="flex flex-col gap-1 pr-4">
      {course.lessons.map(l => (
        <Link
          key={l.id}
          href={`/dashboard/courses/${course.id}/${l.id}`}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            currentLessonId === l.id &&
              'bg-accent text-accent-foreground hover:text-accent-foreground'
          )}
        >
          <CheckCircle className="h-4 w-4" />
          {l.title}
        </Link>
      ))}
    </nav>
  );
}

export default function LessonView({ course, lesson, initialCompleted }: LessonViewProps) {
  const [isCompleted, setIsCompleted] = useState(initialCompleted);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [dialogContent, setDialogContent] = useState<string | null>(null);
  const [dialogTitle, setDialogTitle] = useState('');
  const [isGenerating, startGenerationTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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

  const handleSummarize = async () => {
    setDialogTitle(`AI Summary of "${lesson.title}"`);
    setDialogContent(null);
    setIsDialogOpen(true);
    startGenerationTransition(async () => {
      const result = await summarizeLesson(lesson.content);
      setDialogContent(result);
    });
  };

  const handleExplain = async () => {
    if (!currentUser?.grade) {
        alert("Could not determine student grade to provide an explanation.");
        return;
    }
    setDialogTitle(`AI Explanation for a ${currentUser.grade} Student`);
    setDialogContent(null);
    setIsDialogOpen(true);
    startGenerationTransition(async () => {
      const result = await generateExplanation({
        lessonContent: lesson.content,
        studentGrade: currentUser.grade!,
      });
      setDialogContent(result);
    });
  };

  return (
    <div>
       <div className="md:hidden mb-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">
                <Menu className="h-4 w-4 mr-2" />
                Course Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px]">
                <SheetHeader className='text-left'>
                    <SheetTitle>{course.title}</SheetTitle>
                </SheetHeader>
                <ScrollArea className="h-[calc(100vh-8rem)] mt-6 pr-4">
                    <LessonSidebarNav course={course} currentLessonId={lesson.id} />
                </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      <div className="grid md:grid-cols-[280px_1fr] gap-8 items-start">
        <aside className="hidden md:block">
          <div className="sticky top-24">
            <h3 className="text-lg font-semibold mb-4 font-headline">
              {course.title}
            </h3>
            <ScrollArea className="h-[calc(100vh-12rem)]">
              <LessonSidebarNav course={course} currentLessonId={lesson.id} />
            </ScrollArea>
          </div>
        </aside>

        <main className="bg-card p-4 sm:p-6 md:p-8 rounded-lg shadow-md">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 font-headline text-primary">
            {lesson.title}
          </h1>
          <div className="prose prose-lg max-w-none text-foreground/90 mb-8">
            <p>{lesson.content}</p>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
              tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
              veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
              commodo consequat. Duis aute irure dolor in reprehenderit in voluptate
              velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint
              occaecat cupidatat non proident, sunt in culpa qui officia deserunt
              mollit anim id est laborum.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={() => setIsCompleted(!isCompleted)}
              variant={isCompleted ? 'secondary' : 'default'}
              size="lg"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              {isCompleted ? 'Mark as Incomplete' : 'Mark as Complete'}
            </Button>
            <Button
              onClick={handleSummarize}
              variant="outline"
              size="lg"
              disabled={isGenerating}
            >
                <Sparkles className="mr-2 h-4 w-4 text-accent" />
              Summarize Lesson
            </Button>
            <Button
              onClick={handleExplain}
              variant="outline"
              size="lg"
              disabled={isGenerating || !currentUser}
            >
                <BookOpen className="mr-2 h-4 w-4 text-accent" />
              Get AI Helper
            </Button>
          </div>

          {isCompleted && (
            <Alert className="mt-8 border-primary/50 bg-primary/5">
              <CheckCircle className="h-4 w-4 !text-primary" />
              <AlertTitle className="text-primary">Lesson Completed!</AlertTitle>
              <AlertDescription>
                Great job! You can now proceed to the next lesson.
              </AlertDescription>
            </Alert>
          )}
        </main>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-headline">
                <Sparkles className="h-5 w-5 text-accent" />
                {dialogTitle}
              </DialogTitle>
              <DialogDescription>
                Here is an AI-generated response to your request.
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

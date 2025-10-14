
'use client';

import { useState, useTransition, useEffect } from 'react';
import { Sparkles, Loader2, Menu, BookOpen, Upload } from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Lesson, Course, User } from '@/lib/types';
import { generateExplanation } from '@/lib/actions';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CheckCircle } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface LessonViewProps {
  course: Course;
  lesson: Lesson;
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

export default function LessonView({ course, lesson }: LessonViewProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [lessonContent, setLessonContent] = useState(lesson.content);
  
  const [dialogContent, setDialogContent] = useState<string | null>(null);
  const [dialogTitle, setDialogTitle] = useState('');
  const [isGenerating, startGenerationTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [fileName, setFileName] = useState('');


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
        setLessonContent(data.text);
        toast({
          title: 'PDF Loaded Successfully',
          description: `Extracted text from ${file.name}. You can now use the AI Helper.`,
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
       toast({
          title: 'Invalid File Type',
          description: `Please upload a PDF file.`,
          variant: 'destructive',
        });
        setIsFileLoading(false);
    }
     // Reset file input to allow uploading the same file again
    event.target.value = '';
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
        lessonContent: lessonContent,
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
          
           <div className="space-y-4 mb-8">
                <Label htmlFor="file-upload" className="font-semibold">Upload Your Textbook/Notes</Label>
                <div className="flex items-center justify-center">
                    <Label htmlFor="file-upload" className="w-full">
                        <div className="flex items-center justify-center w-full px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted">
                            {isFileLoading ? (
                                <Loader2 className="h-5 w-5 text-muted-foreground mr-2 animate-spin" />
                            ) : (
                                <Upload className="h-5 w-5 text-muted-foreground mr-2" />
                            )}
                            <span className="text-sm font-medium text-muted-foreground">
                                {fileName || 'Upload a PDF document to get help'}
                            </span>
                        </div>
                        <Input id="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf" disabled={isFileLoading} />
                    </Label>
                </div>
            </div>

          <div className="prose prose-lg max-w-none text-foreground/90 mb-8">
            <Textarea
              className="min-h-[400px] w-full border rounded-md p-4 bg-muted/30"
              value={lessonContent}
              onChange={(e) => setLessonContent(e.target.value)}
              placeholder="Lesson content will appear here..."
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={handleExplain}
              variant="default"
              size="lg"
              disabled={isGenerating || !currentUser || !lessonContent}
            >
                <Sparkles className="mr-2 h-4 w-4" />
              Get AI Helper
            </Button>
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
                Here is an AI-generated response based on the provided content.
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

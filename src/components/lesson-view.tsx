
'use client';

import { useState, useTransition, useEffect } from 'react';
import { Sparkles, Loader2, Menu, BookOpen, Volume2, Upload, Save, FileAudio } from 'lucide-react';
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
import { generateExplanation, generateAudio } from '@/lib/actions';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from './ui/label';
import { Input } from './ui/input';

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
  const [dialogContent, setDialogContent] = useState<string | null>(null);
  const [dialogTitle, setDialogTitle] = useState('');
  const [isGenerating, startGenerationTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingAudio, startAudioGenerationTransition] = useTransition();
  const [offlineAudioUrl, setOfflineAudioUrl] = useState<string | null>(null);
  
  const [pdfTextContent, setPdfTextContent] = useState<string | null>(null);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const { toast } = useToast();
  const [pdfPath, setPdfPath] = useState(`/textbooks/Grade 8_Mathematics_Textbook.pdf`);

  const offlineAudioKey = `offline-audio-${lesson.id}`;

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
    
    // Check for saved offline audio on component mount
    const savedAudio = localStorage.getItem(offlineAudioKey);
    if (savedAudio) {
      setOfflineAudioUrl(savedAudio);
    }
    
    fetchUser();
  }, [lesson.id, offlineAudioKey]);

  const extractTextFromPdf = async (file: File): Promise<string> => {
    setIsParsingPdf(true);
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
      toast({ title: "PDF Processed", description: "Text has been extracted for the AI tools." });
      return data.text;
    } catch (error: any) {
      toast({ title: "Error", description: `Could not process PDF: ${error.message}`, variant: "destructive" });
      return "";
    } finally {
      setIsParsingPdf(false);
    }
  };

  const handleExplain = async () => {
    if (!currentUser?.grade) {
      alert("Could not determine student grade to provide an explanation.");
      return;
    }

    let contentToExplain = pdfTextContent;

    if (!contentToExplain) {
      toast({ title: "Processing PDF...", description: "Please wait while we extract text from the textbook."});
      try {
        const response = await fetch(pdfPath);
        const blob = await response.blob();
        const file = new File([blob], "lesson.pdf", { type: "application/pdf" });
        contentToExplain = await extractTextFromPdf(file);
        setPdfTextContent(contentToExplain);
      } catch (error) {
        toast({ title: "Failed to load PDF", variant: "destructive"});
        return;
      }
    }
    
    if (!contentToExplain) {
        toast({ title: "No content", description: "The PDF appears to be empty or could not be read.", variant: "destructive"});
        return;
    }

    setDialogTitle(`AI Explanation for a ${currentUser.grade} Student`);
    setDialogContent(null);
    setIsDialogOpen(true);
    startGenerationTransition(async () => {
      const result = await generateExplanation({
        lessonContent: contentToExplain!,
        studentGrade: currentUser.grade!,
      });
      setDialogContent(result);
    });
  };

  const handleReadAloud = async () => {
     let contentToRead = pdfTextContent;

    if (!contentToRead) {
      toast({ title: "Processing PDF...", description: "Please wait while we extract text from the textbook for the reader."});
      try {
        const response = await fetch(pdfPath);
        const blob = await response.blob();
        const file = new File([blob], "lesson.pdf", { type: "application/pdf" });
        contentToRead = await extractTextFromPdf(file);
        setPdfTextContent(contentToRead);
      } catch (error) {
        toast({ title: "Failed to load PDF", variant: "destructive"});
        return;
      }
    }

    if (!contentToRead) {
        toast({ title: "No content", description: "The PDF appears to be empty or could not be read.", variant: "destructive"});
        return;
    }

    setAudioUrl(null);
    startAudioGenerationTransition(async () => {
      const result = await generateAudio(contentToRead!.substring(0, 4000)); // Limit for performance
      if (result) {
        setAudioUrl(result);
      }
    });
  };

  const saveAudioForOffline = () => {
    if (audioUrl) {
      try {
        localStorage.setItem(offlineAudioKey, audioUrl);
        setOfflineAudioUrl(audioUrl);
        toast({
          title: "Audio Saved!",
          description: "You can now listen to this lesson offline.",
        });
      } catch (error) {
        toast({
          title: "Could Not Save Audio",
          description: "Your browser's storage might be full.",
          variant: "destructive",
        });
      }
    }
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

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-2 font-headline flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-muted-foreground"/>Textbook
            </h2>
            <div className="prose prose-lg max-w-none text-foreground/90 p-2 border rounded-md bg-muted/30 aspect-[8.5/11]">
                <iframe src={pdfPath} width="100%" height="100%" title={lesson.title}></iframe>
            </div>
          </div>


          <div className="flex flex-col sm:flex-row gap-4">
             <Button
              onClick={handleReadAloud}
              variant="outline"
              size="lg"
              disabled={isGeneratingAudio || isParsingPdf}
            >
              {isGeneratingAudio ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Volume2 className="mr-2 h-4 w-4" />
              )}
              {isGeneratingAudio ? 'Generating Audio...' : 'Read Aloud'}
            </Button>
            <Button
              onClick={handleExplain}
              variant="default"
              size="lg"
              disabled={isGenerating || !currentUser || isParsingPdf}
            >
                <Sparkles className="mr-2 h-4 w-4" />
              Get AI Helper
            </Button>
          </div>
          {isGeneratingAudio && (
            <div className="mt-4 text-center text-muted-foreground">
              <p>The AI is warming up its voice. This might take a moment...</p>
            </div>
          )}
           {(audioUrl || offlineAudioUrl) && (
            <div className="mt-6 p-4 border rounded-lg bg-muted/50 space-y-4">
              <audio controls controlsList="nodownload" src={audioUrl || offlineAudioUrl || ''} className="w-full">
                Your browser does not support the audio element.
              </audio>
              <div className="flex gap-2">
                {audioUrl && !offlineAudioUrl && (
                  <Button variant="secondary" onClick={saveAudioForOffline}>
                    <Save className="mr-2 h-4 w-4" />
                    Save for Offline
                  </Button>
                )}
                {offlineAudioUrl && (
                  <Button variant="secondary" disabled>
                    <FileAudio className="mr-2 h-4 w-4 text-green-500" />
                    Audio Saved Offline
                  </Button>
                )}
              </div>
            </div>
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

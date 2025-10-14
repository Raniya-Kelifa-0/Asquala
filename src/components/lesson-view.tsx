'use client';

import { useState, useTransition, useEffect, useCallback, useRef } from 'react';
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
import { Card, CardContent } from './ui/card';
import * as pdfjsLib from 'pdfjs-dist';
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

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

  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [pageText, setPageText] = useState("");
  const [isPdfLoading, setIsPdfLoading] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);


  // Load the PDF textbook
  useEffect(() => {
    const textbookPath = `/textbooks/Grade 8_Mathematics_Textbook.pdf`;
    const loadingTask = pdfjsLib.getDocument(textbookPath);

    loadingTask.promise.then(loadedPdf => {
      setPdf(loadedPdf);
      setNumPages(loadedPdf.numPages);
      setIsPdfLoading(false);
    }).catch(error => {
        console.error("Error loading PDF:", error);
        toast({ title: "Failed to load textbook", description: "The PDF file could not be found or is corrupted.", variant: "destructive"});
        setIsPdfLoading(false);
    });
  }, [toast]);

  // Render current page and extract text
  const renderPage = useCallback(async (pageNum: number) => {
    if (!pdf) return;

    try {
      const page = await pdf.getPage(pageNum);
      
      // Render PDF page to canvas
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        const renderContext = {
          canvasContext: canvas.getContext('2d')!,
          viewport: viewport,
        };
        await page.render(renderContext).promise;
      }
      
      // Extract text content
      const textContent = await page.getTextContent();
      const text = textContent.items.map(item => (item as any).str).join(' ');
      setPageText(text);

    } catch (error) {
      console.error("Failed to render or extract page text:", error);
      setPageText("Error loading page content.");
    }
  }, [pdf]);

  useEffect(() => {
    if (pdf) {
      renderPage(pageNumber);
    }
  }, [pdf, pageNumber, renderPage]);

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
    if (!pageText.trim()) {
      toast({
        title: "No Content on Page",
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
        lessonContent: pageText,
        studentGrade: currentUser.grade!,
      });
      setDialogContent(result);
    });
  };

  const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages));

  return (
    <div>
      <main className="bg-card p-4 sm:p-6 md:p-8 rounded-lg shadow-md">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 font-headline text-primary">
          {course.title}
        </h1>

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-2 font-headline flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-muted-foreground"/>Student Textbook
          </h2>
          <Card>
              <CardContent className="p-2 flex flex-col items-center">
                  {isPdfLoading ? (
                    <div className="h-[80vh] flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  ) : (
                    <>
                      <div className="overflow-auto w-full">
                        <canvas ref={canvasRef}></canvas>
                      </div>
                      <div className="flex items-center justify-center gap-4 mt-4">
                        <Button onClick={goToPrevPage} disabled={pageNumber <= 1}>
                          <ArrowLeft className="mr-2"/> Previous
                        </Button>
                        <span className="font-medium">
                          Page {pageNumber} of {numPages}
                        </span>
                        <Button onClick={goToNextPage} disabled={pageNumber >= numPages}>
                          Next <ArrowRight className="ml-2"/>
                        </Button>
                      </div>
                    </>
                  )}
              </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-4">
          <div className="flex items-center gap-4">
            <Button onClick={handleExplain} variant="default" size="lg" disabled={isGenerating || !currentUser || isPdfLoading}>
              {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
              )}
              AI Helper for This Page
            </Button>
            {/*
            <Button variant="outline" size="icon" disabled={isPdfLoading}>
                <Volume2 />
            </Button>
            */}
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
  );
}

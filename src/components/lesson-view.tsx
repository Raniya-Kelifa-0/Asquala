
'use client';

import { useState, useTransition, useEffect, useCallback, useRef } from 'react';
import { Sparkles, Loader2, ArrowLeft, ArrowRight, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Lesson, Course, User } from '@/lib/types';
import { generateExplanation } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from './ui/card';
import * as pdfjsLib from 'pdfjs-dist';
import { Input } from './ui/input';
import { Avatar, AvatarFallback } from './ui/avatar';
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

interface LessonViewProps {
  course: Course;
  lesson: Lesson;
}

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export default function LessonView({ course, lesson }: LessonViewProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isGenerating, startGenerationTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [pageText, setPageText] = useState("");
  const [isPdfLoading, setIsPdfLoading] = useState(true);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userQuestion, setUserQuestion] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  const renderPage = useCallback(async (pageNum: number) => {
    if (!pdf) return;
    setIsPdfLoading(true);
    try {
      const page = await pdf.getPage(pageNum);
      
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
      
      const textContent = await page.getTextContent();
      const text = textContent.items.map(item => (item as any).str).join(' ');
      setPageText(text);

    } catch (error) {
      console.error("Failed to render or extract page text:", error);
      setPageText("Error loading page content.");
    } finally {
      setIsPdfLoading(false);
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

  const handleOpenHelper = () => {
    if (!pageText.trim()) {
      toast({
        title: "No Content on Page",
        description: "There is no text on the current page to analyze.",
        variant: "destructive"
      });
      return;
    }
    setChatHistory([]);
    setUserQuestion("");
    setIsDialogOpen(true);
  };
  
  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuestion.trim() || !currentUser?.grade) {
      return;
    }

    const newChatHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: userQuestion }];
    setChatHistory(newChatHistory);
    setUserQuestion("");
    
    startGenerationTransition(async () => {
      const result = await generateExplanation({
        lessonContent: pageText,
        studentGrade: currentUser.grade!,
        question: userQuestion,
      });
      setChatHistory(prev => [...prev, { role: 'assistant', content: result }]);
    });
  }


  const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-headline">{course.title}</h1>
            <p className="text-muted-foreground">{lesson.title}</p>
        </div>
        <div className="flex items-center justify-end gap-2">
             <Button onClick={handleOpenHelper} variant="default" size="sm" disabled={!currentUser || isPdfLoading}>
              <Bot className="mr-2 h-4 w-4" />
              AI Helper
            </Button>
            {/* 
            <Button onClick={handleReadAloud} variant="outline" size="icon" disabled={isGenerating || isPdfLoading || isSpeaking}>
                {isSpeaking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            */}
        </div>
      </div>
      
      <Card>
        <CardContent className="p-2 flex flex-col items-center">
            {isPdfLoading && (!pdf || !canvasRef.current?.toDataURL()) ? (
              <div className="h-[80vh] w-full flex items-center justify-center bg-muted rounded-md">
                  <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : null}
            <div className={isPdfLoading ? 'hidden' : 'w-full'}>
              <div className="overflow-auto w-full flex justify-center">
                  <canvas ref={canvasRef}></canvas>
              </div>
              <div className="flex items-center justify-center gap-4 mt-4">
                <Button onClick={goToPrevPage} disabled={pageNumber <= 1}>
                  <ArrowLeft className="mr-2"/> Previous
                </Button>
                <span className="font-medium text-muted-foreground">
                  Page {pageNumber} of {numPages}
                </span>
                <Button onClick={goToNextPage} disabled={pageNumber >= numPages}>
                  Next <ArrowRight className="ml-2"/>
                </Button>
              </div>
            </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg flex flex-col h-[70vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-headline">
              <Bot className="h-5 w-5 text-accent" />
              AI Helper for Page {pageNumber}
            </DialogTitle>
            <DialogDescription>
              Ask a question about the content on this page.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-grow p-4 rounded-md bg-muted/50 -mx-6 px-6">
              <div className="space-y-4">
                 {chatHistory.length === 0 && (
                    <div className="text-center text-muted-foreground p-8">
                      <p>You can ask things like:</p>
                      <ul className="text-sm list-inside list-disc mt-2">
                        <li>"Summarize this page"</li>
                        <li>"Explain the main concept"</li>
                        <li>"Give me an example"</li>
                      </ul>
                    </div>
                 )}
                 {chatHistory.map((message, index) => (
                    <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                      {message.role === 'assistant' && (
                        <Avatar className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center">
                          <Bot className="w-5 h-5"/>
                        </Avatar>
                      )}
                      <div className={`rounded-lg p-3 max-w-sm text-sm ${
                        message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-background'
                      }`}>
                          {message.content}
                      </div>
                       {message.role === 'user' && (
                        <Avatar className="w-8 h-8">
                          <AvatarFallback>{currentUser?.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                 ))}
                 {isGenerating && (
                    <div className="flex items-start gap-3">
                        <Avatar className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center">
                          <Bot className="w-5 h-5"/>
                        </Avatar>
                        <div className="rounded-lg p-3 bg-background flex items-center">
                          <Loader2 className="w-5 h-5 animate-spin"/>
                        </div>
                    </div>
                 )}
              </div>
          </ScrollArea>
          <DialogFooter>
             <form onSubmit={handleAskQuestion} className="flex w-full gap-2">
                <Input
                    placeholder="Ask a question..."
                    value={userQuestion}
                    onChange={(e) => setUserQuestion(e.target.value)}
                    disabled={isGenerating}
                />
                <Button type="submit" disabled={isGenerating || !userQuestion.trim()}>Send</Button>
            </form>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

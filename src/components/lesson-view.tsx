

'use client';

import { useState, useTransition, useEffect, useCallback, useRef } from 'react';
import { Sparkles, Loader2, ArrowLeft, ArrowRight, Bot, PanelLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Lesson, Course, User } from '@/lib/types';
import { generateExplanation } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from './ui/card';
import * as pdfjsLib from 'pdfjs-dist';
import { Input } from './ui/input';
import { Avatar, AvatarFallback } from './ui/avatar';
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

interface LessonViewProps {
  course: Course;
  lesson: Lesson;
  documentType?: 'textbook' | 'exam';
}

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

const ChatInterface = ({
    chatHistory,
    userQuestion,
    setUserQuestion,
    handleAskQuestion,
    isGenerating,
    currentUser,
    pageNumber,
    onClose,
}: {
    chatHistory: ChatMessage[],
    userQuestion: string,
    setUserQuestion: (q: string) => void,
    handleAskQuestion: (e: React.FormEvent) => void,
    isGenerating: boolean,
    currentUser: User | null,
    pageNumber: number,
    onClose?: () => void,
}) => (
    <>
         <div className="p-6 border-b relative">
          <h2 className="text-lg font-semibold flex items-center gap-2 font-headline">
            <Bot className="h-6 w-6 text-primary" />
            AI Helper for Page {pageNumber}
          </h2>
          <p className="text-sm text-muted-foreground">
            Ask a question about the content on this page.
          </p>
          {onClose && (
            <Button variant="ghost" size="icon" className="absolute top-4 right-4" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <ScrollArea className="flex-grow p-6">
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
                    <div className={`whitespace-pre-wrap rounded-lg p-3 max-w-sm text-sm ${
                    message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-background border'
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
                    <div className="rounded-lg p-3 bg-background border flex items-center">
                        <Loader2 className="w-5 h-5 animate-spin"/>
                    </div>
                </div>
                )}
            </div>
        </ScrollArea>
        <div className="p-4 border-t">
            <form onSubmit={handleAskQuestion} className="flex w-full gap-2">
            <Input
                placeholder="Ask a question..."
                value={userQuestion}
                onChange={(e) => setUserQuestion(e.target.value)}
                disabled={isGenerating}
            />
            <Button type="submit" disabled={isGenerating || !userQuestion.trim()}>Send</Button>
        </form>
        </div>
    </>
)


export default function LessonView({ course, lesson, documentType = 'textbook' }: LessonViewProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isGenerating, startGenerationTransition] = useTransition();
  const { toast } = useToast();

  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [pageText, setPageText] = useState("");
  const [isPdfLoading, setIsPdfLoading] = useState(true);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userQuestion, setUserQuestion] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const renderTask = useRef<pdfjsLib.RenderTask | null>(null);
  const [isRendering, setIsRendering] = useState(false);

  useEffect(() => {
    let docPath = '';
    if (documentType === 'textbook') {
        if (course.title === 'Mathematics' && course.grade === 8) {
            docPath = '/textbooks/G8_Maths.pdf';
        } else if (course.title === 'Biology' && course.grade === 8) {
            docPath = '/textbooks/G8_Biology.pdf';
        }
    } else if (documentType === 'exam') {
        const examInfo = course.modelExams?.find(e => e.id === lesson.id);
        if (examInfo) {
            docPath = `/Exams/${examInfo.file}`;
        }
    }


    if (docPath) {
      const loadingTask = pdfjsLib.getDocument(docPath);
      loadingTask.promise.then(loadedPdf => {
        setPdf(loadedPdf);
        setNumPages(loadedPdf.numPages);
        setIsPdfLoading(false);
      }).catch(error => {
          console.error("Error loading PDF:", error);
          toast({ title: "Failed to load document", description: "The PDF file could not be found or is corrupted.", variant: "destructive"});
          setIsPdfLoading(false);
      });
    } else {
        setIsPdfLoading(false);
    }
  }, [course, lesson, documentType, toast]);

  const renderPage = useCallback(async (pageNum: number) => {
    if (!pdf) return;

    if (renderTask.current) {
      renderTask.current.cancel();
    }
    
    setIsRendering(true);
    
    try {
      const page = await pdf.getPage(pageNum);
      
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current;
      if (canvas) {
        const context = canvas.getContext('2d')!;
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };
        renderTask.current = page.render(renderContext);
        await renderTask.current.promise;
      }
      
      const textContent = await page.getTextContent();
      const text = textContent.items.map(item => (item as any).str).join(' ');
      setPageText(text);

    } catch (error: any) {
      if (error.name !== 'RenderingCancelledException') {
        console.error("Failed to render or extract page text:", error);
        setPageText("Error loading page content.");
      }
    } finally {
      setIsRendering(false);
      renderTask.current = null;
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

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const question = userQuestion.trim();
    if (!question || !currentUser?.grade) {
      return;
    }

    const newChatHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: question }];
    setChatHistory(newChatHistory);
    setUserQuestion("");
    
    startGenerationTransition(async () => {
      const result = await generateExplanation({
        lessonContent: pageText,
        studentGrade: currentUser.grade!,
        question: question,
      });
      setChatHistory(prev => [...prev, { role: 'assistant', content: result }]);
    });
  }


  const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
        <div className="lg:col-span-2 h-full flex flex-col">
            <Card id="lesson-view-doc" className="flex-grow flex flex-col">
                <CardHeader>
                    <CardTitle>{course.title}</CardTitle>
                    <CardDescription>{lesson.title}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow relative p-0 flex justify-center items-start overflow-hidden bg-muted">
                    {(isPdfLoading || isRendering) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    )}
                    <ScrollArea className="h-full w-full">
                        <div className="p-4 flex justify-center">
                           <canvas ref={canvasRef} className="shadow-lg"></canvas>
                        </div>
                    </ScrollArea>
                </CardContent>
                {pdf && <CardFooter id="lesson-view-nav" className="flex items-center justify-center gap-4 p-4 border-t">
                     <Button onClick={goToPrevPage} disabled={pageNumber <= 1 || isRendering}>
                        <ArrowLeft className="mr-2"/> Previous
                    </Button>
                    <span className="font-medium text-muted-foreground">
                        Page {pageNumber} of {numPages}
                    </span>
                    <Button onClick={goToNextPage} disabled={pageNumber >= numPages || isRendering}>
                        Next <ArrowRight className="ml-2"/>
                    </Button>
                </CardFooter>}
            </Card>
        </div>

        {/* AI Helper for Desktop */}
        <div id="lesson-view-ai" className="hidden lg:flex flex-col h-full">
            <Card className="flex-grow flex flex-col">
                <ChatInterface 
                    chatHistory={chatHistory}
                    userQuestion={userQuestion}
                    setUserQuestion={setUserQuestion}
                    handleAskQuestion={handleAskQuestion}
                    isGenerating={isGenerating}
                    currentUser={currentUser}
                    pageNumber={pageNumber}
                />
            </Card>
        </div>

        {/* AI Helper Trigger for Mobile */}
        <div className="lg:hidden fixed bottom-4 right-4 z-50">
             <Button size="lg" className="rounded-full shadow-lg" onClick={() => mobileDialogRef.current?.showModal()}>
                <Bot className="mr-2 h-5 w-5" />
                AI Helper
            </Button>
        </div>

        {/* AI Helper Dialog for Mobile */}
        <dialog ref={mobileDialogRef} className="lg:hidden fixed bottom-0 m-0 w-full h-[80vh] bg-background rounded-t-lg shadow-lg p-0 open:animate-in open:slide-in-from-bottom-full close:animate-out close:slide-out-to-bottom-full transition-all duration-500">
             <div className="flex flex-col h-full">
                <ChatInterface 
                    chatHistory={chatHistory}
                    userQuestion={userQuestion}
                    setUserQuestion={setUserQuestion}
                    handleAskQuestion={handleAskQuestion}
                    isGenerating={isGenerating}
                    currentUser={currentUser}
                    pageNumber={pageNumber}
                    onClose={() => mobileDialogRef.current?.close()}
                />
             </div>
        </dialog>
    </div>
  );
}

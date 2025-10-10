
'use client';

import { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, CalendarPlus, FileUp, Download, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, parseISO, isValid } from "date-fns";
import { cn } from "@/lib/utils";
import { NewExamDialog } from "@/components/new-exam-dialog";
import { EditExamDialog } from "@/components/edit-exam-dialog";
import type { Exam } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

const Countdown = ({ date }: { date: Date }) => {
  const [days, setDays] = useState(0);

  useEffect(() => {
    const calculateDays = () => {
      if (!isValid(date)) {
        setDays(0);
        return;
      }
      
      const today = new Date();
      const todayUTC = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      const examDateUTC = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

      const diffTime = examDateUTC.getTime() - todayUTC.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      setDays(diffDays >= 0 ? diffDays : 0);
    };

    calculateDays();
    const interval = setInterval(calculateDays, 1000 * 60 * 60);
    return () => clearInterval(interval);
  }, [date]);

  return (
    <div className="text-center bg-primary text-primary-foreground p-3 rounded-lg w-40 h-40 flex flex-col items-center justify-center shadow-lg">
      <div className="text-5xl font-bold tracking-tighter">{days}</div>
      <div className="text-sm uppercase tracking-wider mt-1">{days === 1 ? 'Day' : 'Days'} Left</div>
    </div>
  );
};

const ExamTableSkeleton = () => (
    <div className="space-y-4">
        <div className="border rounded-lg p-4">
            <Skeleton className="h-8 w-1/3 mb-4" />
            <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
        </div>
    </div>
);

const parseEnvDate = (dateString: string | undefined): Date => {
  if (!dateString) return new Date('invalid');
  return parseISO(dateString);
};

const nationalExams = [
  {
    id: 'nat-exam-6',
    name: 'Grade 6 National Exam',
    grade: 'Grade 6',
    startDate: parseEnvDate(process.env.NEXT_PUBLIC_GRADE_6_EXAM),
  },
  {
    id: 'nat-exam-8',
    name: 'Grade 8 Regional Exam',
    grade: 'Grade 8',
    startDate: parseEnvDate(process.env.NEXT_PUBLIC_GRADE_8_EXAM),
  },
  {
    id: 'nat-exam-12',
    name: 'ESSLE (Grade 12 National Exam)',
    grade: 'Grade 12',
    startDate: parseEnvDate(process.env.NEXT_PUBLIC_GRADE_12_EXAM),
  },
];


export default function ExamsPage() {
  const [schoolExams, setSchoolExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNewExamDialogOpen, setIsNewExamDialogOpen] = useState(false);
  const [isEditExamDialogOpen, setIsEditExamDialogOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [examToDelete, setExamToDelete] = useState<Exam | null>(null);
  const { toast } = useToast();
    
  const fetchExams = async (signal?: AbortSignal) => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error('Authentication token not found.');

      const response = await fetch('/api/exams', {
        headers: { 'Authorization': `Bearer ${token}` },
        signal
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch exams');
      }

      const data = await response.json();
      const formattedExams = data.map((exam: any) => ({
          ...exam,
          startDate: exam.startdate ? new Date(exam.startdate) : new Date('invalid'),
          endDate: exam.enddate ? new Date(exam.enddate) : new Date('invalid'),
      }));
      setSchoolExams(formattedExams);
    } catch (err: any)
{
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchExams(controller.signal);
    return () => controller.abort();
  }, []);

  const groupedExams = useMemo(() => {
    const grouped = schoolExams.reduce((acc, exam) => {
        const examName = exam.name || 'Uncategorized Exams';
        const grade = exam.grade || 'Unassigned Grade';

        if (!acc[examName]) {
            acc[examName] = {};
        }
        if (!acc[examName][grade]) {
            acc[examName][grade] = [];
        }
        acc[examName][grade].push(exam);
        return acc;
    }, {} as Record<string, Record<string, Exam[]>>);

    // Sort exams within each grade by date
    for (const examName in grouped) {
        for (const grade in grouped[examName]) {
            grouped[examName][grade].sort((a, b) => (b.startDate?.getTime() || 0) - (a.startDate?.getTime() || 0));
        }
    }
    
    return grouped;
  }, [schoolExams]);
  
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "Scheduled":
        return "bg-blue-100 text-blue-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleDownloadTemplate = () => {
    const csvHeader = "name,grade,section,subject,startdate\n";
    const csvExample = "Quarter 1 Midterm,Grade 7,A,General Science,2024-10-15\n";
    const csvContent = csvHeader + csvExample;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute("download", "exam_schedule_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExamModified = () => {
    fetchExams();
  };

  const handleEditClick = (exam: Exam) => {
    setSelectedExam(exam);
    setIsEditExamDialogOpen(true);
  };

  const handleDeleteClick = (exam: Exam) => {
    setExamToDelete(exam);
  };

  const confirmDelete = async () => {
    if (!examToDelete) return;

    try {
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error('Authentication token not found.');
      
      const response = await fetch(`/api/exams/${examToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete exam');
      }

      toast({
        title: "Exam Deleted",
        description: `Successfully removed ${examToDelete.name} from the schedule.`,
      });
      fetchExams();
    } catch (err: any) {
       toast({
        title: "Error",
        description: `Could not delete exam: ${err.message}`,
        variant: "destructive",
      });
    } finally {
      setExamToDelete(null);
    }
  };
  
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Exams & Assessments</h1>
          <p className="text-muted-foreground">
            Schedule, manage, and track all school and national exams.
          </p>
        </div>
        <div className="flex gap-2">
           <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileUp className="mr-2 h-4 w-4" />
                Import Schedule
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Exam Schedule</DialogTitle>
                <DialogDescription>
                  Upload a CSV file to schedule multiple exams at once.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="flex flex-col gap-2 p-4 rounded-lg border bg-muted/50">
                    <p className="text-sm text-muted-foreground">
                    Ensure your file has columns for: <strong>name</strong>, <strong>grade</strong>, <strong>section</strong>, <strong>subject</strong>, and <strong>startdate (YYYY-MM-DD)</strong>.
                    </p>
                    <Button variant="secondary" type="button" onClick={handleDownloadTemplate}>
                        <Download className="mr-2 h-4 w-4"/>
                        Download Template
                    </Button>
                </div>
                <div className="grid w-full max-w-sm items-center gap-1.5 pt-4">
                  <Label htmlFor="schedule-file">Schedule File</Label>
                  <Input id="schedule-file" type="file" accept=".csv" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Upload and Schedule</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button onClick={() => setIsNewExamDialogOpen(true)}>
            <CalendarPlus className="mr-2 h-4 w-4" />
            Schedule School Exam
          </Button>
        </div>
      </div>

      <NewExamDialog
        open={isNewExamDialogOpen}
        onOpenChange={setIsNewExamDialogOpen}
        onExamScheduled={handleExamModified}
      />

      {selectedExam && (
        <EditExamDialog
            open={isEditExamDialogOpen}
            onOpenChange={setIsEditExamDialogOpen}
            exam={selectedExam}
            onExamUpdated={handleExamModified}
        />
      )}

      <AlertDialog open={!!examToDelete} onOpenChange={(open) => !open && setExamToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the exam &quot;<strong>{examToDelete?.name}</strong>&quot;. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setExamToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={confirmDelete}
            >
              Delete Exam
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Tabs defaultValue="school">
        <TabsList>
            <TabsTrigger value="school">School Exams</TabsTrigger>
            <TabsTrigger value="national">National Exams</TabsTrigger>
        </TabsList>
         <TabsContent value="school" className="mt-6">
            <Card>
                <CardHeader>
                    <CardTitle>Scheduled School Exams</CardTitle>
                    <CardDescription>
                        A list of all upcoming and completed internal school exams, grouped by title and grade.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                    <ExamTableSkeleton />
                    ) : error ? (
                    <div className="text-center text-destructive p-8">{error}</div>
                    ) : (
                      <Accordion type="multiple" className="w-full space-y-4" defaultValue={Object.keys(groupedExams)}>
                        {Object.entries(groupedExams).map(([examName, grades]) => (
                          <AccordionItem value={examName} key={examName} className="border rounded-lg">
                            <AccordionTrigger className="px-4 py-3 hover:no-underline text-lg font-semibold">
                              {examName}
                            </AccordionTrigger>
                            <AccordionContent className="px-2 pb-2 space-y-2">
                              <Accordion type="multiple" className="w-full space-y-2" defaultValue={Object.keys(grades)}>
                                {Object.entries(grades).map(([grade, examsInGrade]) => (
                                   <AccordionItem value={grade} key={grade} className="border rounded-lg bg-muted/50">
                                      <AccordionTrigger className="px-4 py-2 hover:no-underline">
                                          <h4 className="font-semibold">{grade}</h4>
                                      </AccordionTrigger>
                                      <AccordionContent className="p-2 bg-background rounded-b-lg">
                                        <Table>
                                          <TableHeader>
                                              <TableRow>
                                                  <TableHead>Section</TableHead>
                                                  <TableHead className="w-[40%]">Subject(s)</TableHead>
                                                  <TableHead>Date</TableHead>
                                                  <TableHead>Status</TableHead>
                                                  <TableHead className="text-right">Actions</TableHead>
                                              </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                          {examsInGrade.map((exam) => (
                                              <TableRow key={exam.id}>
                                              <TableCell>{exam.section || 'All'}</TableCell>
                                              <TableCell>
                                                  {Array.isArray(exam.subject) ? exam.subject.join(', ') : exam.subject}
                                              </TableCell>
                                              <TableCell>
                                                  {isValid(exam.startDate) ? format(exam.startDate, "PPP") : 'Not set'}
                                              </TableCell>
                                              <TableCell>
                                                  <Badge variant="outline" className={cn("capitalize", getStatusVariant(exam.status))}>
                                                  {exam.status}
                                                  </Badge>
                                              </TableCell>
                                              <TableCell className="text-right">
                                                  <DropdownMenu>
                                                  <DropdownMenuTrigger asChild>
                                                      <Button variant="ghost" className="h-8 w-8 p-0">
                                                      <span className="sr-only">Open menu</span>
                                                      <MoreHorizontal className="h-4 w-4" />
                                                      </Button>
                                                  </DropdownMenuTrigger>
                                                  <DropdownMenuContent align="end">
                                                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                      <DropdownMenuItem onSelect={() => handleEditClick(exam)}>Edit Details</DropdownMenuItem>
                                                      <DropdownMenuItem className="text-destructive" onSelect={() => handleDeleteClick(exam)}>
                                                          Cancel Exam
                                                      </DropdownMenuItem>
                                                  </DropdownMenuContent>
                                                  </DropdownMenu>
                                              </TableCell>
                                              </TableRow>
                                          ))}
                                          </TableBody>
                                        </Table>
                                      </AccordionContent>
                                  </AccordionItem>
                                ))}
                              </Accordion>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    )}
                    {!isLoading && !error && schoolExams.length === 0 && (
                        <div className="text-center py-16 text-muted-foreground">
                            <p>No school exams have been scheduled yet.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="national" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nationalExams.map(exam => {
                    const isDateValid = isValid(exam.startDate);
                    return (
                        <Card key={exam.id} className="flex flex-col">
                            <CardHeader>
                                <CardTitle>{exam.name}</CardTitle>
                                <CardDescription>{exam.grade}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow flex items-center justify-center">
                                {isDateValid ? <Countdown date={exam.startDate} /> : 
                                <div className="text-center bg-muted text-muted-foreground p-3 rounded-lg w-40 h-40 flex flex-col items-center justify-center">
                                    <div className="text-lg font-bold">Not Set</div>
                                </div>
                                }
                            </CardContent>
                            <CardContent>
                                <div className="flex items-center text-sm text-muted-foreground">
                                    <Clock className="mr-2 h-4 w-4" />
                                    <span>Scheduled for: {isDateValid ? format(exam.startDate, 'PPP') : 'Date not set'}</span>
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
             {nationalExams.length === 0 && (
              <div className="text-center py-16 text-muted-foreground bg-card rounded-lg">
                  <p>National exam dates are not set.</p>
              </div>
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

    
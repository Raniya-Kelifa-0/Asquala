
"use client";

import { useState, useEffect } from "react";
import { exams as initialExams } from "@/lib/data";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { NewExamDialog } from "@/components/new-exam-dialog";
import type { Exam } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Countdown = ({ date }: { date: Date }) => {
  const [days, setDays] = useState(0);

  useEffect(() => {
    const calculateDays = () => {
      const today = new Date();
      const examDate = new Date(date);
      // Add 1 to include the current day in the countdown
      const daysRemaining = differenceInDays(examDate, today) + 1;
      setDays(daysRemaining > 0 ? daysRemaining : 0);
    };

    calculateDays();
    // No need for an interval if we are just showing days. 
    // The component will re-render and recalculate on page load.
  }, [date]);

  return (
    <div className="text-center bg-primary text-primary-foreground p-3 rounded-lg w-40 h-40 flex flex-col items-center justify-center shadow-lg">
      <div className="text-5xl font-bold tracking-tighter">{days}</div>
      <div className="text-sm uppercase tracking-wider mt-1">{days === 1 ? 'Day' : 'Days'} Left</div>
    </div>
  );
};


export default function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
    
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
    const csvHeader = "Exam Name,Grade,Section,Subject,Start Date (YYYY-MM-DD)\n";
    const csvExample = "Quarter 1 Midterm,Grade 7,A,General Science,2024-10-15\n";
    const csvContent = csvHeader + csvExample;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute("download", "exam_schedule_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleScheduleExam = (newExam: Exam) => {
    setExams([newExam, ...exams].sort((a,b) => b.startDate.getTime() - a.startDate.getTime()));
  };
  
  const nationalExams = exams.filter(e => e.name.toLowerCase().includes('national') || e.name.toLowerCase().includes('regional') || e.name.toLowerCase().includes('essle'));
  const schoolExams = exams.filter(e => !nationalExams.some(ne => ne.id === e.id));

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
                  Upload a CSV or Excel file to schedule multiple exams at once.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="flex flex-col gap-2 p-4 rounded-lg border bg-muted/50">
                    <p className="text-sm text-muted-foreground">
                    Ensure your file has columns for: <strong>Exam Name</strong>, <strong>Grade</strong>, <strong>Section</strong>, <strong>Subject</strong>, <strong>Start Date (YYYY-MM-DD)</strong>.
                    </p>
                    <Button variant="secondary" onClick={handleDownloadTemplate}>
                        <Download className="mr-2 h-4 w-4"/>
                        Download Template
                    </Button>
                </div>
                <div className="grid w-full max-w-sm items-center gap-1.5 pt-4">
                  <Label htmlFor="schedule-file">Schedule File</Label>
                  <Input id="schedule-file" type="file" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Upload and Schedule</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button onClick={() => setIsDialogOpen(true)}>
            <CalendarPlus className="mr-2 h-4 w-4" />
            Schedule School Exam
          </Button>
        </div>
      </div>

      <NewExamDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onExamScheduled={handleScheduleExam}
      />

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
                    A list of all upcoming and completed internal school exams.
                </CardDescription>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Exam Name</TableHead>
                        <TableHead>Grade & Section</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {schoolExams.map((exam) => (
                        <TableRow key={exam.id}>
                        <TableCell className="font-medium">{exam.name}</TableCell>
                        <TableCell>
                            {exam.grade}, Section {exam.section}
                        </TableCell>
                        <TableCell>{exam.subject}</TableCell>
                        <TableCell>
                            {format(exam.startDate, "PPP")}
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
                                <DropdownMenuItem>View Results</DropdownMenuItem>
                                <DropdownMenuItem>Edit Details</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">
                                Cancel Exam
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
                {schoolExams.length === 0 && (
                    <div className="text-center py-16 text-muted-foreground">
                        <p>No school exams have been scheduled yet.</p>
                    </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="national" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nationalExams.map(exam => (
                    <Card key={exam.id} className="flex flex-col">
                        <CardHeader>
                            <CardTitle>{exam.name}</CardTitle>
                            <CardDescription>{exam.grade}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow flex items-center justify-center">
                            <Countdown date={exam.startDate} />
                        </CardContent>
                        <CardContent>
                            <div className="flex items-center text-sm text-muted-foreground">
                                <Clock className="mr-2 h-4 w-4" />
                                <span>Scheduled for: {format(exam.startDate, 'PPP')}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
             {nationalExams.length === 0 && (
              <div className="text-center py-16 text-muted-foreground bg-card rounded-lg">
                  <p>No national exams have been scheduled yet.</p>
              </div>
            )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

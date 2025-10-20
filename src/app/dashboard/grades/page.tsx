
"use client";

import { useState, useMemo } from "react";
import { grades, user, reportCardStatus } from "@/lib/data";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { ReportCardView } from "@/components/report-card-view";
import { cn } from "@/lib/utils";
import type { Grade } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";


export default function GradesPage() {
  const allQuarters = useMemo(() => [...new Set(grades.map(g => g.quarter))].sort(), []);
  const [selectedQuarter, setSelectedQuarter] = useState<string>(allQuarters[0] || "");
  const [isReportCardOpen, setIsReportCardOpen] = useState(false);

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'bg-green-500 hover:bg-green-500';
    if (grade >= 80) return 'bg-blue-500 hover:bg-blue-500';
    if (grade >= 70) return 'bg-yellow-500 hover:bg-yellow-500';
    return 'bg-red-500 hover:bg-red-500';
  };

  const gradesForSelectedQuarter = useMemo(() => {
    return grades.filter(g => g.quarter === selectedQuarter);
  }, [selectedQuarter]);
  
  const isReportCardApproved = reportCardStatus[selectedQuarter];
  const averageScore = gradesForSelectedQuarter.length > 0 ? gradesForSelectedQuarter.reduce((acc, g) => acc + g.grade, 0) / gradesForSelectedQuarter.length : 0;


  return (
    <div className="space-y-8">
      <div id="grades-header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Grades & Results</h1>
          <p className="text-muted-foreground">
            View your academic performance by quarter and generate approved report cards.
          </p>
        </div>
        <div className="w-full md:w-auto">
          <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
            <SelectTrigger className="md:w-[180px]">
              <SelectValue placeholder="Select a quarter" />
            </SelectTrigger>
            <SelectContent>
              {allQuarters.map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Dialog open={isReportCardOpen} onOpenChange={setIsReportCardOpen}>
        <Card id="grades-quarter-card">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                <CardTitle>{selectedQuarter}</CardTitle>
                <CardDescription>
                    {isReportCardApproved ? `Overall Average: ${averageScore.toFixed(1)}%` : 'Awaiting final approval from your teacher.'}
                </CardDescription>
                </div>
                {isReportCardApproved ? (
                    <DialogTrigger asChild>
                        <Button id="grades-report-card-button">
                            <Award className="mr-2 h-4 w-4" />
                            View Report Card
                        </Button>
                    </DialogTrigger>
                ) : (
                <Button disabled variant="outline">
                    Report Card Pending
                </Button>
                )}
            </CardHeader>
            <CardContent>
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead className="text-right">Final Score</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {gradesForSelectedQuarter.length > 0 ? gradesForSelectedQuarter.map((grade) => (
                    <TableRow key={`${grade.courseid}-${grade.quarter}`}>
                        <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                        <TableCell className="text-right">
                        <Badge className={cn("text-white w-12 justify-center", getGradeColor(grade.grade))}>{grade.grade}</Badge>
                        </TableCell>
                    </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={2} className="text-center text-muted-foreground py-8">
                                No grades recorded for this quarter yet.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
            </CardContent>
        </Card>

        <DialogContent className="max-w-4xl p-0">
          <ScrollArea className="max-h-[90vh]">
            <DialogHeader className="p-6 pb-0">
                <DialogTitle>Official Report Card</DialogTitle>
                <DialogDescription>
                    Your report card for {selectedQuarter}. You can save or print this page.
                </DialogDescription>
            </DialogHeader>
            <ReportCardView 
                student={user}
                grades={gradesForSelectedQuarter}
                quarter={selectedQuarter}
                rank={{ position: 5, total: 25 }}
                conduct="A"
            />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

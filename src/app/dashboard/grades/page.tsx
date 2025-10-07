
"use client";

import { useState } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { ReportCardView } from "@/components/report-card-view";
import { cn } from "@/lib/utils";
import type { Grade } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";


export default function GradesPage() {
  const [selectedQuarterGrades, setSelectedQuarterGrades] = useState<Grade[]>([]);

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'bg-green-500 hover:bg-green-500';
    if (grade >= 80) return 'bg-blue-500 hover:bg-blue-500';
    if (grade >= 70) return 'bg-yellow-500 hover:bg-yellow-500';
    return 'bg-red-500 hover:bg-red-500';
  };

  const quarters = [...new Set(grades.map(g => g.quarter))].sort();

  const handleViewReportCard = (quarter: string) => {
    const gradesForQuarter = grades.filter(g => g.quarter === quarter);
    setSelectedQuarterGrades(gradesForQuarter);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Grades & Results</h1>
        <p className="text-muted-foreground">
          View your academic performance by quarter and generate approved report cards.
        </p>
      </div>

      <Dialog>
        <div className="space-y-6">
          {quarters.map(quarter => {
            const isApproved = reportCardStatus[quarter];
            const gradesForQuarter = grades.filter(g => g.quarter === quarter);
            const averageScore = gradesForQuarter.length > 0 ? gradesForQuarter.reduce((acc, g) => acc + g.grade, 0) / gradesForQuarter.length : 0;

            return (
              <Card key={quarter}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>{quarter}</CardTitle>
                    <CardDescription>
                      {isApproved ? `Overall Average: ${averageScore.toFixed(1)}%` : 'Awaiting final approval from your teacher.'}
                    </CardDescription>
                  </div>
                  {isApproved ? (
                     <DialogTrigger asChild>
                        <Button onClick={() => handleViewReportCard(quarter)}>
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
                      {gradesForQuarter.map((grade) => (
                        <TableRow key={grade.courseId}>
                          <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                          <TableCell className="text-right">
                            <Badge className={cn("text-white w-12 justify-center", getGradeColor(grade.grade))}>{grade.grade}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <DialogContent className="max-w-4xl p-0">
          <ScrollArea className="max-h-[90vh]">
            <DialogHeader className="p-6 pb-0">
                <DialogTitle>Official Report Card</DialogTitle>
                <DialogDescription>
                    Your report card for the academic term. You can save or print this page.
                </DialogDescription>
            </DialogHeader>
            <ReportCardView 
                student={user}
                grades={selectedQuarterGrades}
                quarter={selectedQuarterGrades[0]?.quarter || ''}
                rank={{ position: 5, total: 25 }}
                conduct="A"
            />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

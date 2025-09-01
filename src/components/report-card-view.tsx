
"use client";

import type { Grade, User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
import { format } from "date-fns";

interface ReportCardViewProps {
  student: User;
  grades: Grade[];
  quarter: string;
}

export function ReportCardView({ student, grades, quarter }: ReportCardViewProps) {
  const totalMarks = grades.reduce((acc, g) => acc + g.grade, 0);
  const maxMarks = grades.length * 100;
  const overallPercentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  const getGradeLetter = (score: number) => {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
  }

  return (
    <div className="bg-card text-card-foreground p-8 rounded-lg border m-6">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b">
        <div className="flex items-center gap-4">
          <Image src="/asq.png" alt="School Logo" width={60} height={60} data-ai-hint="logo" />
          <div>
            <h1 className="text-2xl font-bold font-headline text-primary">Asquala International Academy</h1>
            <p className="text-muted-foreground">Official Student Report Card</p>
          </div>
        </div>
        <div className="text-center sm:text-right">
            <p className="font-semibold">{quarter}</p>
            <p className="text-sm text-muted-foreground">Academic Year: {new Date().getFullYear()}</p>
        </div>
      </header>

      <main className="space-y-6 my-6">
        <Card>
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Student Name</p>
                <p className="font-semibold">{student.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Student ID</p>
                <p className="font-semibold">{student.studentId}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Grade</p>
                <p className="font-semibold">{student.grade}</p>
              </div>
               <div>
                <p className="text-sm text-muted-foreground">Section</p>
                <p className="font-semibold">{student.section}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Academic Performance</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Subject</TableHead>
                            <TableHead className="text-right">Max Score</TableHead>
                            <TableHead className="text-right">Final Score</TableHead>
                            <TableHead className="text-right">Grade</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {grades.map((grade) => (
                            <TableRow key={grade.courseId}>
                                <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                                <TableCell className="text-right">100</TableCell>
                                <TableCell className="text-right font-semibold">{grade.grade}</TableCell>
                                <TableCell className="text-right">{getGradeLetter(grade.grade)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                    <TableFooter>
                        <TableRow className="bg-muted/50">
                            <TableHead>Total / Overall</TableHead>
                            <TableHead className="text-right">{maxMarks}</TableHead>
                            <TableHead className="text-right font-bold">{totalMarks}</TableHead>
                            <TableHead className="text-right font-bold">{overallPercentage.toFixed(1)}%</TableHead>
                        </TableRow>
                    </TableFooter>
                </Table>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Teacher's Remarks</CardTitle>
                <CardDescription>Comments on conduct and overall performance.</CardDescription>
            </CardHeader>
            <CardContent>
                <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
                    "Mohammed has shown exceptional dedication and a strong sense of curiosity this term. His active participation in class discussions is commendable. He is a respectful and collaborative student with great potential. Keep up the fantastic work!"
                </blockquote>
            </CardContent>
        </Card>

      </main>

      <footer className="pt-6 border-t text-sm text-muted-foreground space-y-4">
        <div className="flex flex-col sm:flex-row justify-between gap-8">
            <div>
                <p className="font-semibold mb-2">Date of Issue</p>
                <p>{format(new Date(), 'PPP')}</p>
            </div>
             <div className="w-48 text-center">
                <div className="border-b-2 border-dotted border-foreground h-12"></div>
                <p className="mt-2">Principal's Signature</p>
            </div>
        </div>
        <p className="text-center text-xs">&copy; {new Date().getFullYear()} Asquala International Academy. All rights reserved.</p>
      </footer>
    </div>
  );
}

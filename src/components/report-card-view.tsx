
"use client";

import type { Grade, User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { format } from "date-fns";
import { Download, Award, Star } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRef } from "react";

interface ReportCardViewProps {
  student: User;
  grades: Grade[];
  quarter: string;
  rank: { position: number, total: number };
  conduct: 'A' | 'B' | 'C';
}

export function ReportCardView({ student, grades, quarter, rank, conduct }: ReportCardViewProps) {
  const reportCardRef = useRef<HTMLDivElement>(null);
  
  const totalMarks = grades.reduce((acc, g) => acc + g.grade, 0);
  const maxMarks = grades.length * 100;
  const overallPercentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  
  const handleDownload = () => {
    const input = reportCardRef.current;
    if (input) {
      html2canvas(input, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`report-card-${student.name?.replace(' ', '-')}-${quarter}.pdf`);
      });
    }
  };

  return (
    <div className="p-6">
        <div ref={reportCardRef} className="bg-card text-card-foreground p-8 rounded-lg border">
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
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {grades.map((grade) => (
                                <TableRow key={grade.courseId}>
                                    <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                                    <TableCell className="text-right">100</TableCell>
                                    <TableCell className="text-right font-semibold">{grade.grade}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow className="bg-muted/50">
                                <TableHead>Total / Overall</TableHead>
                                <TableHead className="text-right">{maxMarks}</TableHead>
                                <TableHead className="text-right font-bold">{totalMarks} ({overallPercentage.toFixed(1)}%)</TableHead>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Award className="text-accent" />
                            Rank & Conduct
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-around text-center">
                        <div>
                            <p className="text-sm text-muted-foreground">Class Rank</p>
                            <p className="text-2xl font-bold">#{rank.position} <span className="text-base font-normal">/ {rank.total}</span></p>
                        </div>
                         <div>
                            <p className="text-sm text-muted-foreground">Conduct</p>
                            <p className="text-2xl font-bold">{conduct}</p>
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Star className="text-yellow-500" />
                            Teacher's Remarks
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground text-sm">
                            "Mohammed has shown exceptional dedication this term. His active participation is commendable. A respectful and collaborative student with great potential."
                        </blockquote>
                    </CardContent>
                </Card>
            </div>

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
        <div className="mt-6 flex justify-end">
            <Button onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download PDF
            </Button>
        </div>
    </div>
  );
}

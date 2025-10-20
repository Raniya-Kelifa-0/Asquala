
"use client";

import type { Grade, User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { format } from "date-fns";
import { Download, Award, Star, MessageSquare } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRef } from "react";
import { schoolName } from "@/lib/data";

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
      html2canvas(input, { scale: 2, backgroundColor: null }).then((canvas) => {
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
    <div className="p-4 sm:p-6">
      <div ref={reportCardRef} className="bg-card text-card-foreground p-8 rounded-lg border-2 border-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.toptal.com/designers/subtlepatterns/uploads/confetti-doodles.png')] opacity-[0.03] z-0"></div>
        <div className="relative z-10">
          <header className="text-center mb-6">
              <h1 className="text-3xl font-bold font-headline text-primary">{schoolName}</h1>
              <p className="text-muted-foreground text-lg">Certificate of Achievement & Official Report</p>
          </header>

          <main className="space-y-6">
              <div className="text-center">
                  <p className="text-lg">This certificate is awarded to</p>
                  <h2 className="text-4xl font-bold font-headline animate-gradient bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] bg-clip-text text-transparent my-2">{student.name}</h2>
                  <p className="text-lg">for outstanding academic effort in <span className="font-semibold">{student.grade}</span> during <span className="font-semibold">{quarter}</span>.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <Card className="bg-transparent border-0 shadow-none">
                      <CardHeader>
                          <CardTitle className="flex items-center justify-center gap-2 text-primary">
                              <Star />
                              Overall Average
                          </CardTitle>
                      </CardHeader>
                      <CardContent>
                          <p className="text-5xl font-bold">{overallPercentage.toFixed(1)}%</p>
                      </CardContent>
                  </Card>
                   <Card className="bg-transparent border-0 shadow-none">
                      <CardHeader>
                          <CardTitle className="flex items-center justify-center gap-2 text-accent">
                              <Award />
                              Class Rank
                          </CardTitle>
                      </CardHeader>
                      <CardContent>
                           <p className="text-5xl font-bold">#{rank.position} <span className="text-2xl font-normal text-muted-foreground">/ {rank.total}</span></p>
                      </CardContent>
                  </Card>
                   <Card className="bg-transparent border-0 shadow-none">
                      <CardHeader>
                          <CardTitle className="flex items-center justify-center gap-2 text-primary">
                               <MessageSquare />
                              Conduct
                          </CardTitle>
                      </CardHeader>
                      <CardContent>
                          <p className="text-5xl font-bold">{conduct}</p>
                      </CardContent>
                  </Card>
              </div>

              <Card className="bg-background/50">
                  <CardHeader>
                      <CardTitle>Quarterly Performance Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Subject</TableHead>
                                  <TableHead className="text-right">Final Score</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {grades.map((grade) => (
                                  <TableRow key={grade.courseid}>
                                      <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                                      <TableCell className="text-right font-semibold">{grade.grade}</TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  </CardContent>
              </Card>

          </main>

          <footer className="pt-6 border-t mt-6 text-sm text-muted-foreground">
              <div className="flex justify-between items-end">
                  <div>
                      <p className="font-semibold">Date of Issue:</p>
                      <p>{format(new Date(), 'PPP')}</p>
                  </div>
                  <div className="w-48 text-center">
                      <div className="border-b-2 border-dotted border-foreground h-12"></div>
                      <p className="mt-2">Principal's Signature</p>
                  </div>
              </div>
          </footer>
        </div>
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

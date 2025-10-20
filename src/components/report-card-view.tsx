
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
      html2canvas(input, { scale: 2, backgroundColor: '#ffffff' }).then((canvas) => {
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
    <div className="p-4 sm:p-6 bg-muted">
      <div ref={reportCardRef} className="bg-white text-black p-8 rounded-lg border-2 border-gray-300 w-[210mm] min-h-[297mm] mx-auto">
        <div className="relative z-10">
          <header className="flex justify-between items-center mb-8 pb-4 border-b-2 border-gray-200">
              <div className="text-left">
                <h1 className="text-3xl font-bold font-headline text-gray-800">{schoolName}</h1>
                <p className="text-gray-600 text-lg">Official Report Card</p>
              </div>
              <div className="w-20 h-20 flex-shrink-0">
                 <Image src="/asq.png" alt="School Logo" width={80} height={80} data-ai-hint="logo" />
              </div>
          </header>

          <main className="space-y-6">
              <Card className="shadow-none border-gray-200 bg-white">
                <CardHeader>
                    <CardTitle className="text-gray-800">Student Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-gray-700"><strong>Student Name:</strong> {student.name}</div>
                    <div className="text-gray-700"><strong>Grade:</strong> {student.grade}</div>
                    <div className="text-gray-700"><strong>Section:</strong> {student.section}</div>
                    <div className="text-gray-700"><strong>Reporting Period:</strong> {quarter}</div>
                </CardContent>
              </Card>
              
              <Card className="shadow-none border-gray-200 bg-white">
                  <CardHeader>
                      <CardTitle className="text-gray-800">Quarterly Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead className="text-gray-600">Subject</TableHead>
                                  <TableHead className="text-right text-gray-600">Final Score</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {grades.map((grade) => (
                                  <TableRow key={grade.courseid}>
                                      <TableCell className="font-medium text-gray-800">{grade.courseTitle}</TableCell>
                                      <TableCell className="text-right font-semibold text-gray-800">{grade.grade}</TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                           <TableFooter>
                            <TableRow className="bg-gray-100">
                                <TableCell className="font-bold text-gray-800">Overall Average</TableCell>
                                <TableCell className="text-right font-bold text-lg text-blue-600">{overallPercentage.toFixed(1)}%</TableCell>
                            </TableRow>
                          </TableFooter>
                      </Table>
                  </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card className="shadow-none border-gray-200 bg-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-gray-700">
                           <Award /> Class Rank
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                         <p className="text-3xl font-bold text-gray-800">#{rank.position} <span className="text-xl font-normal text-gray-500">/ {rank.total}</span></p>
                    </CardContent>
                </Card>
                 <Card className="shadow-none border-gray-200 bg-white">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-gray-700">
                           <MessageSquare /> Conduct
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold text-gray-800">{conduct}</p>
                    </CardContent>
                </Card>
              </div>

          </main>

          <footer className="pt-8 mt-8 border-t-2 border-gray-200 text-xs text-gray-500">
              <div className="mb-6">
                <h4 className="font-semibold text-gray-700 mb-2">Teacher's Remarks:</h4>
                <p className="italic">"{student.name} has shown commendable dedication and a strong sense of curiosity this term. Active participation in class discussions is a key strength. A respectful and collaborative student with great potential. Keep up the fantastic work!"</p>
              </div>
              <div className="flex justify-between items-end">
                  <div>
                      <p className="font-semibold text-gray-700">Date of Issue:</p>
                      <p>{format(new Date(), 'PPP')}</p>
                  </div>
                  <div className="w-48 text-center">
                      <div className="border-b-2 border-dotted border-gray-400 h-12"></div>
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

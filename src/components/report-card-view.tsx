
"use client";

import type { Grade, User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Download, Award, MessageSquare } from "lucide-react";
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
    <div className="bg-gray-100 dark:bg-gray-900 p-4 sm:p-8">
      <div className="flex justify-end mb-4">
        <Button onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>
      <div ref={reportCardRef} className="bg-white text-black p-8 shadow-lg mx-auto" style={{ width: '210mm', minHeight: '297mm', fontFamily: 'Arial, sans-serif' }}>
        <header className="text-center mb-8 pb-4 border-b-2 border-gray-300">
            <h1 className="text-4xl font-bold text-gray-800">{schoolName}</h1>
            <p className="text-gray-600 text-lg mt-1">Official Student Report Card</p>
        </header>

        <main className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-700 border-b pb-2 mb-4">Student Information</h2>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-md">
                  <div><span className="font-semibold text-gray-600">Student Name:</span> {student.name}</div>
                  <div><span className="font-semibold text-gray-600">Grade:</span> {student.grade}</div>
                  <div><span className="font-semibold text-gray-600">Student ID:</span> {student.studentid || 'N/A'}</div>
                  <div><span className="font-semibold text-gray-600">Section:</span> {student.section}</div>
                  <div><span className="font-semibold text-gray-600">Reporting Period:</span> {quarter}</div>
              </div>
            </section>
            
            <section>
              <h2 className="text-xl font-semibold text-gray-700 border-b pb-2 mb-4">Academic Performance</h2>
              <Table>
                  <TableHeader>
                      <TableRow className="bg-gray-50">
                          <TableHead className="text-gray-600 font-semibold">Subject</TableHead>
                          <TableHead className="text-right text-gray-600 font-semibold">Final Score (/100)</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {grades.map((grade) => (
                          <TableRow key={grade.courseid} className="even:bg-gray-50">
                              <TableCell className="font-medium text-gray-800 py-3">{grade.courseTitle}</TableCell>
                              <TableCell className="text-right font-medium text-gray-800 py-3">{grade.grade}</TableCell>
                          </TableRow>
                      ))}
                  </TableBody>
                    <TableFooter>
                    <TableRow className="bg-gray-200">
                        <TableCell className="font-bold text-lg text-gray-800 py-3">Overall Average</TableCell>
                        <TableCell className="text-right font-bold text-lg text-blue-600 py-3">{overallPercentage.toFixed(1)}%</TableCell>
                    </TableRow>
                  </TableFooter>
              </Table>
            </section>

            <section className="grid grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-2"><Award className="text-blue-500"/>Class Rank</h3>
                  <p className="text-3xl font-bold text-gray-800">{rank.position}<span className="text-xl font-normal text-gray-500"> / {rank.total}</span></p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-2"><MessageSquare className="text-green-500"/>Conduct</h3>
                  <p className="text-3xl font-bold text-gray-800">{conduct}</p>
                </div>
            </section>
             <section>
                <h3 className="font-semibold text-gray-700 mb-2">Teacher's Remarks:</h3>
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <p className="italic text-gray-600">"{student.name} has shown commendable dedication and a strong sense of curiosity this term. Active participation in class discussions is a key strength. A respectful and collaborative student with great potential. Keep up the fantastic work!"</p>
                </div>
            </section>
        </main>

        <footer className="pt-10 mt-10 border-t-2 border-gray-300 text-xs text-gray-500">
            <div className="flex justify-between items-end">
                <div>
                    <p className="font-semibold text-gray-700">Date of Issue:</p>
                    <p>{format(new Date(), 'PPP')}</p>
                </div>
                <div className="w-48 text-center">
                    <div className="border-b-2 border-dotted border-gray-400 h-12 mb-1"></div>
                    <p>Principal's Signature</p>
                </div>
            </div>
        </footer>
      </div>
    </div>
  );
}

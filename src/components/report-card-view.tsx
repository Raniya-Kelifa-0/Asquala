
"use client";

import type { Grade, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Download, Award, MessageSquare, GraduationCap } from "lucide-react";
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
  
  const handleDownload = async () => {
    const input = reportCardRef.current;
    if (!input) return;

    const canvas = await html2canvas(input, { scale: 2.5, backgroundColor: "#ffffff" });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const ratio = canvasWidth / canvasHeight;

    let imgWidth = pdfWidth;
    let imgHeight = imgWidth / ratio;
    
    // If the image is taller than the PDF page, scale it down to fit.
    if (imgHeight > pdfHeight) {
        imgHeight = pdfHeight;
        imgWidth = imgHeight * ratio;
    }

    const x = (pdfWidth - imgWidth) / 2;
    const y = (pdfHeight - imgHeight) / 2;
    
    pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
    pdf.save(`report-card-${student.name?.replace(" ", "-")}-${quarter}.pdf`);
  };

  return (
    <div className="bg-gray-100 p-4 sm:p-8" style={{ fontFamily: "var(--font-sans), sans-serif" }}>
      <div className="flex justify-end mb-4">
        <Button onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>
      <div ref={reportCardRef} className="bg-white text-black p-6 mx-auto" style={{ width: '210mm', height: '297mm', boxSizing: 'border-box' }}>
        <header className="text-center mb-6 pb-3 border-b-2 border-gray-300 flex items-center justify-center gap-4">
            <GraduationCap className="h-10 w-10 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{schoolName}</h1>
              <p className="text-gray-600 text-md">Official Student Report Card</p>
            </div>
        </header>

        <main className="space-y-6">
            <section>
              <h2 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-3">Student Information</h2>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                  <div><span className="font-semibold text-gray-600">Student Name:</span> {student.name}</div>
                  <div><span className="font-semibold text-gray-600">Grade:</span> {student.grade}</div>
                  <div><span className="font-semibold text-gray-600">Student ID:</span> {student.studentid || 'N/A'}</div>
                  <div><span className="font-semibold text-gray-600">Section:</span> {student.section}</div>
                  <div><span className="font-semibold text-gray-600">Reporting Period:</span> {quarter}</div>
                  <div><span className="font-semibold text-gray-600">Date of Issue:</span> {format(new Date(), 'PPP')}</div>
              </div>
            </section>
            
            <div className="grid grid-cols-5 gap-6">
                <section className="col-span-3">
                  <h2 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-3">Academic Performance</h2>
                  <table className="w-full text-sm">
                      <thead>
                          <tr className="bg-gray-100">
                              <th className="text-left p-2 text-gray-600 font-semibold">Subject</th>
                              <th className="text-right p-2 text-gray-600 font-semibold">Score (/100)</th>
                          </tr>
                      </thead>
                      <tbody>
                          {grades.map((grade) => (
                              <tr key={grade.courseid} className="border-b border-gray-200 even:bg-gray-50">
                                  <td className="p-2 font-medium text-gray-800">{grade.courseTitle}</td>
                                  <td className="text-right font-medium text-gray-800 p-2">{grade.grade}</td>
                              </tr>
                          ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-200">
                            <td className="font-bold text-md text-gray-800 p-2">Overall Average</td>
                            <td className="text-right font-bold text-md text-blue-600 p-2">{overallPercentage.toFixed(1)}%</td>
                        </tr>
                      </tfoot>
                  </table>
                </section>
                <aside className="col-span-2 space-y-4">
                    <div className="border border-gray-200 rounded-lg p-3">
                      <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-1 text-md"><Award className="text-blue-500"/>Class Rank</h3>
                      <p className="text-2xl font-bold text-gray-800">{rank.position}<span className="text-lg font-normal text-gray-500"> / {rank.total}</span></p>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-3">
                      <h3 className="font-semibold text-gray-700 flex items-center gap-2 mb-1 text-md"><MessageSquare className="text-green-500"/>Conduct</h3>
                      <p className="text-2xl font-bold text-gray-800">{conduct}</p>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                        <h3 className="font-semibold text-gray-700 mb-2 text-md">Teacher's Remarks:</h3>
                        <p className="italic text-gray-600 text-sm whitespace-pre-wrap">"{student.name?.split(' ')[0]} has shown commendable dedication and a strong sense of curiosity this term. Active participation in class discussions is a key strength. A respectful and collaborative student with great potential. Keep up the fantastic work!"</p>
                    </div>
                </aside>
            </div>
        </main>

        <footer className="absolute bottom-6 left-8 right-8 pt-4 mt-6 border-t-2 border-gray-300 text-xs text-gray-500">
            <div className="flex justify-between items-end">
                <p className="max-w-xs">This is an official document. Any unauthorized alteration is strictly prohibited.<br/>&copy; {new Date().getFullYear()} {schoolName}. All rights reserved.</p>
                <div className="w-48 text-center">
                    <div className="border-b-2 border-dotted border-gray-400 h-10 mb-1"></div>
                    <p>Principal's Signature</p>
                </div>
            </div>
        </footer>
      </div>
    </div>
  );
}

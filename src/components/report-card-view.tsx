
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

    // The canvas should be high-resolution to ensure good PDF quality.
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
    
    // Calculate the height of the image in the PDF, maintaining aspect ratio
    const imgHeight = (canvasHeight * pdfWidth) / canvasWidth;
    let heightLeft = imgHeight;
    let position = 0;

    // Add the first page
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    // Add new pages if the content is taller than one page
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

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
      <div ref={reportCardRef} className="bg-white text-black p-8 mx-auto" style={{ width: '210mm', minHeight: '297mm' }}>
        <header className="text-center mb-8 pb-4 border-b-2 border-gray-300 flex items-center justify-center gap-4">
            <GraduationCap className="h-12 w-12 text-blue-600" />
            <div>
              <h1 className="text-4xl font-bold text-gray-800">{schoolName}</h1>
              <p className="text-gray-600 text-lg mt-1">Official Student Report Card</p>
            </div>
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
              <table className="w-full">
                  <thead>
                      <tr className="bg-gray-100">
                          <th className="text-left p-3 text-gray-600 font-semibold">Subject</th>
                          <th className="text-right p-3 text-gray-600 font-semibold">Final Score (/100)</th>
                      </tr>
                  </thead>
                  <tbody>
                      {grades.map((grade) => (
                          <tr key={grade.courseid} className="border-b border-gray-200 even:bg-gray-50">
                              <td className="p-3 font-medium text-gray-800">{grade.courseTitle}</td>
                              <td className="text-right font-medium text-gray-800 p-3">{grade.grade}</td>
                          </tr>
                      ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-200">
                        <td className="font-bold text-lg text-gray-800 p-3">Overall Average</td>
                        <td className="text-right font-bold text-lg text-blue-600 p-3">{overallPercentage.toFixed(1)}%</td>
                    </tr>
                  </tfoot>
              </table>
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
                  <p className="italic text-gray-600 whitespace-pre-wrap">"{student.name} has shown commendable dedication and a strong sense of curiosity this term. Active participation in class discussions is a key strength. A respectful and collaborative student with great potential. Keep up the fantastic work!"</p>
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

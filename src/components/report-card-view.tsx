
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

    const canvas = await html2canvas(input, { scale: 3, backgroundColor: "#ffffff" });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgProps = pdf.getImageProperties(imgData);
    const imgRatio = imgProps.height / imgProps.width;
    let imgWidth = pdfWidth;
    let imgHeight = pdfWidth * imgRatio;

    if (imgHeight > pdfHeight) {
      imgHeight = pdfHeight;
      imgWidth = pdfHeight / imgRatio;
    }

    const x = (pdfWidth - imgWidth) / 2;
    const y = (pdfHeight - imgHeight) / 2;
    
    pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
    pdf.save(`report-card-${student.name?.replace(" ", "-")}-${quarter}.pdf`);
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-800 p-4 sm:p-8 flex flex-col items-center" style={{ fontFamily: "var(--font-sans), sans-serif" }}>
      <div className="w-full max-w-4xl flex justify-end mb-4">
        <Button onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>
      <div ref={reportCardRef} className="bg-white text-black p-6 shadow-lg relative" style={{ width: '210mm', height: '297mm', boxSizing: 'border-box' }}>
        {/* Header */}
        <header className="text-center mb-6 pb-4 border-b-2 border-gray-800">
            <h1 className="text-3xl font-bold text-gray-800">{schoolName}</h1>
            <p className="text-gray-600 text-lg">Official Student Report Card</p>
        </header>

        <main className="pb-24"> {/* Add padding-bottom to avoid overlap with footer */}
            {/* Student Information */}
            <section className="border border-gray-300 rounded-lg p-4 bg-gray-50 mb-6">
              <h2 className="text-xl font-bold text-gray-700 border-b-2 border-gray-200 pb-2 mb-3">Student Information</h2>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-md">
                  <div><span className="font-semibold text-gray-600">Student Name:</span> {student.name}</div>
                  <div><span className="font-semibold text-gray-600">Grade:</span> {student.grade}</div>
                  <div><span className="font-semibold text-gray-600">Student ID:</span> {student.studentid || 'N/A'}</div>
                  <div><span className="font-semibold text-gray-600">Section:</span> {student.section}</div>
                  <div><span className="font-semibold text-gray-600">Reporting Period:</span> {quarter}</div>
                  <div><span className="font-semibold text-gray-600">Date of Issue:</span> {format(new Date(), 'PPP')}</div>
              </div>
            </section>
            
            <div className="grid grid-cols-5 gap-6">
                {/* Academic Performance Table */}
                <section className="col-span-3">
                  <h2 className="text-xl font-bold text-gray-700 border-b-2 border-gray-200 pb-2 mb-3">Academic Performance</h2>
                  <div className="border border-gray-300 rounded-lg overflow-hidden">
                    <table className="w-full text-md">
                        <thead className="bg-gray-200">
                            <tr>
                                <th className="text-left p-3 font-bold text-gray-700">Subject</th>
                                <th className="text-center p-3 font-bold text-gray-700 w-32">Score (/100)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {grades.map((grade) => (
                                <tr key={grade.courseid} className="border-b border-gray-200 last:border-b-0 even:bg-gray-50">
                                    <td className="p-3 font-medium text-gray-800">{grade.courseTitle}</td>
                                    <td className="text-center font-bold text-gray-800 p-3">{grade.grade}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-gray-800 text-white">
                          <tr>
                              <td className="font-bold text-lg p-3">Overall Average</td>
                              <td className="text-center font-bold text-lg p-3">{overallPercentage.toFixed(1)}%</td>
                          </tr>
                        </tfoot>
                    </table>
                  </div>
                </section>

                {/* Summary & Remarks */}
                <aside className="col-span-2 space-y-4">
                     <div className="border border-gray-300 rounded-lg p-4 text-center bg-gray-50">
                      <h3 className="font-bold text-gray-700 flex items-center justify-center gap-2 text-lg mb-1"><Award className="text-yellow-500"/>Class Rank</h3>
                      <p className="text-3xl font-bold text-gray-800">{rank.position}<span className="text-xl font-normal text-gray-500"> / {rank.total}</span></p>
                    </div>
                    <div className="border border-gray-300 rounded-lg p-4 text-center bg-gray-50">
                      <h3 className="font-bold text-gray-700 flex items-center justify-center gap-2 text-lg mb-1"><GraduationCap className="text-green-500"/>Conduct Grade</h3>
                      <p className="text-3xl font-bold text-gray-800">{conduct}</p>
                    </div>
                </aside>
            </div>
             <section className="mt-6">
                <h2 className="text-xl font-bold text-gray-700 border-b-2 border-gray-200 pb-2 mb-3">Teacher's Remarks</h2>
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                    <p className="italic text-gray-600 text-sm whitespace-pre-wrap">"{student.name?.split(' ')[0]} has shown commendable dedication and a strong sense of curiosity this term. Active participation in class discussions is a key strength. A respectful and collaborative student with great potential. Keep up the fantastic work!"</p>
                </div>
             </section>
        </main>

        {/* Footer */}
        <footer className="absolute bottom-6 left-8 right-8 pt-4 mt-8 border-t-2 border-gray-800 text-xs text-gray-500">
            <div className="flex justify-between items-end">
                <p className="max-w-xs">&copy; {new Date().getFullYear()} {schoolName}. This is an official document. Any unauthorized alteration is strictly prohibited.</p>
                <div className="w-56 text-center">
                    <div className="border-b-2 border-dotted border-gray-500 h-12 mb-1"></div>
                    <p className="font-semibold">Principal's Signature</p>
                </div>
            </div>
        </footer>
      </div>
    </div>
  );
}

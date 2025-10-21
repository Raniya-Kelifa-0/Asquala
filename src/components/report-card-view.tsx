"use client";

import type { Grade, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Download, Award, GraduationCap } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRef } from "react";
import { schoolName } from "@/lib/data";

interface ReportCardViewProps {
  student: User;
  grades: Grade[];
  quarter: string;
  rank: { position: number; total: number };
  conduct: "A" | "B" | "C";
}

export function ReportCardView({
  student,
  grades,
  quarter,
  rank,
  conduct,
}: ReportCardViewProps) {
  const reportCardRef = useRef<HTMLDivElement>(null);

  const totalMarks = grades.reduce((acc, g) => acc + g.grade, 0);
  const maxMarks = grades.length * 100;
  const overallPercentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;

  const handleDownload = async () => {
    const input = reportCardRef.current;
    if (!input) return;

    try {
      const canvas = await html2canvas(input, {
        scale: 3,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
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

      pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
      pdf.save(`report-card-${student.name?.replace(" ", "-")}-${quarter}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  // Generate teacher remarks based on performance
  const generateTeacherRemarks = () => {
    const firstName = student.name?.split(" ")[0] || "The student";
    const percentage = overallPercentage;

    if (percentage >= 90) {
      return `${firstName} has demonstrated exceptional academic performance this quarter, consistently exceeding expectations across all subjects. Their dedication, critical thinking skills, and active participation in class discussions are commendable. ${firstName} shows great leadership potential and is a positive influence on classmates.`;
    } else if (percentage >= 80) {
      return `${firstName} has shown strong academic progress and consistent effort this quarter. They actively participate in class and demonstrate good understanding of the material. With continued focus and practice, ${firstName} has the potential to achieve even higher results. Keep up the good work!`;
    } else if (percentage >= 70) {
      return `${firstName} is making satisfactory progress and shows good potential. There is room for improvement in consistency and subject mastery. I encourage more regular review of materials and active participation in class discussions to enhance understanding.`;
    } else {
      return `${firstName} would benefit from additional support and focused effort in several subjects. I recommend developing better study habits and seeking help when needed. With dedication and consistent work, significant improvement is certainly achievable.`;
    }
  };

  return (
    <div
      className="bg-gray-100 dark:bg-gray-800 p-4 sm:p-8 flex flex-col items-center min-h-screen"
      style={{ fontFamily: "var(--font-sans), sans-serif" }}
    >
      <div className="w-full max-w-4xl flex justify-end mb-4">
        <Button onClick={handleDownload} className="print:hidden">
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>

      {/* Report Card Container */}
      <div
        ref={reportCardRef}
        className="bg-white text-black p-8 shadow-lg relative print:shadow-none"
        style={{
          width: "210mm",
          minHeight: "297mm",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <header className="text-center mb-8 pb-4 border-b-2 border-gray-800">
          <h1 className="text-3xl font-bold text-gray-800">{schoolName}</h1>
          <p className="text-gray-600 text-lg mt-2">
            Official Student Report Card
          </p>
        </header>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Student Information */}
          <section className="border border-gray-300 rounded-lg p-4 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-700 border-b-2 border-gray-200 pb-2 mb-3">
              Student Information
            </h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <div>
                <span className="font-semibold text-gray-600">
                  Student Name:
                </span>{" "}
                {student.name}
              </div>
              <div>
                <span className="font-semibold text-gray-600">Grade:</span>{" "}
                {student.grade}
              </div>
              <div>
                <span className="font-semibold text-gray-600">
                  Student ID:
                </span>{" "}
                {student.studentid || "N/A"}
              </div>
              <div>
                <span className="font-semibold text-gray-600">Section:</span>{" "}
                {student.section}
              </div>
              <div>
                <span className="font-semibold text-gray-600">
                  Reporting Period:
                </span>{" "}
                {quarter}
              </div>
              <div>
                <span className="font-semibold text-gray-600">
                  Date of Issue:
                </span>{" "}
                {format(new Date(), "PPP")}
              </div>
            </div>
          </section>

          {/* Subject and Score Table */}
          <section>
            <h2 className="text-xl font-bold text-gray-700 border-b-2 border-gray-200 pb-2 mb-3">
              Subject and Score
            </h2>
            <div className="border border-gray-300 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-200">
                  <tr>
                    <th className="text-left p-3 font-bold text-gray-700">
                      Subject
                    </th>
                    <th className="text-center p-3 font-bold text-gray-700 w-32">
                      Score (/100)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {grades.map((grade, index) => (
                    <tr
                      key={grade.courseid}
                      className={`border-b border-gray-200 ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <td className="p-3 font-medium text-gray-800">
                        {grade.courseTitle}
                      </td>
                      <td className="text-center font-bold text-gray-800 p-3">
                        {grade.grade}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-800 text-white">
                  <tr>
                    <td className="font-bold text-lg p-3">Overall Average</td>
                    <td className="text-center font-bold text-lg p-3">
                      {overallPercentage.toFixed(1)}%
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Rank & Conduct */}
          <div className="grid grid-cols-2 gap-6">
            <section className="border border-gray-300 rounded-lg p-4 text-center bg-gray-50">
              <h3 className="font-bold text-gray-700 flex items-center justify-center gap-2 text-lg mb-3">
                <Award className="text-yellow-500 h-6 w-6" />
                Class Rank
              </h3>
              <p className="text-3xl font-bold text-gray-800">
                {rank.position}
                <span className="text-xl font-normal text-gray-500">
                  {" "}
                  / {rank.total}
                </span>
              </p>
            </section>

            <section className="border border-gray-300 rounded-lg p-4 text-center bg-gray-50">
              <h3 className="font-bold text-gray-700 flex items-center justify-center gap-2 text-lg mb-3">
                <GraduationCap className="text-green-500 h-6 w-6" />
                Conduct Grade
              </h3>
              <p className="text-3xl font-bold text-gray-800">{conduct}</p>
            </section>
          </div>

          {/* Teacher's Remarks */}
          <section>
            <h2 className="text-xl font-bold text-gray-700 border-b-2 border-gray-200 pb-2 mb-3">
              Teacher&apos;s Remarks
            </h2>
            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 min-h-[120px]">
              <p className="text-gray-700 leading-relaxed">
                {generateTeacherRemarks()}
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t-2 border-gray-800 text-xs text-gray-500 flex justify-between items-end">
          <div className="max-w-xs">
            <p>
              &copy; {new Date().getFullYear()} {schoolName}. This is an
              official document. Any unauthorized alteration is strictly
              prohibited.
            </p>
          </div>
          <div className="w-48 text-center">
            <div className="border-b-2 border-dotted border-gray-500 h-12 mb-1"></div>
            <p className="font-semibold">Principal&apos;s Signature</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  FileText,
  Users,
  BarChart2,
  PieChart,
  ClipboardCheck,
  GraduationCap,
  Banknote,
} from "lucide-react";
import Link from "next/link";

export default function ReportsPage() {
  const reports = [
    {
      title: "Student Performance",
      description: "Analyze grade averages, top performers, and overall academic progress.",
      icon: GraduationCap,
      href: "/admin/reports/student-performance",
    },
    {
      title: "Teacher Workload",
      description: "View classes assigned, subjects handled, and student count per teacher.",
      icon: Users,
      href: "/admin/reports/teacher-workload",
    },
    {
      title: "Exam Analytics",
      description: "Review results summary per exam, class, or subject.",
      icon: BarChart2,
      href: "/admin/reports/exam-analytics",
    },
    {
      title: "Custom Report Builder",
      description: "Export custom data with filters for grade, section, date, and more.",
      icon: FileText,
      href: "/admin/reports/custom-report-builder",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Reports & Analytics</h1>
        <p className="text-muted-foreground">
          Gain actionable insights into your school's performance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.title} className="flex flex-col">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <report.icon className="h-6 w-6" />
                </div>
                <div>
                    <CardTitle>{report.title}</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">
                {report.description}
              </p>
            </CardContent>
             <CardContent>
                 <Button asChild className="w-full">
                    <Link href={report.href}>Generate Report</Link>
                </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

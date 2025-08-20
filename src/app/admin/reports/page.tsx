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

export default function ReportsPage() {
  const reports = [
    {
      title: "Student Performance",
      description: "Analyze grade averages, top performers, and attendance vs. grades.",
      icon: GraduationCap,
    },
    {
      title: "Teacher Workload",
      description: "View classes assigned, subjects handled, and student count per teacher.",
      icon: Users,
    },
    {
      title: "Attendance Reports",
      description: "Track daily, monthly, and yearly attendance by student, class, or grade.",
      icon: ClipboardCheck,
    },
    {
      title: "Exam Analytics",
      description: "Review results summary per exam, class, or subject.",
      icon: BarChart2,
    },
    {
      title: "Financial Reports",
      description: "Track fee collection trends, outstanding fees, and payment summaries.",
      icon: Banknote,
    },
    {
      title: "Custom Report Builder",
      description: "Export custom data with filters for grade, section, date, and more.",
      icon: FileText,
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
          <Card key={report.title}>
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <report.icon className="h-6 w-6" />
                </div>
                <div>
                    <CardTitle>{report.title}</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {report.description}
              </p>
              <Button className="mt-4">Generate Report</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

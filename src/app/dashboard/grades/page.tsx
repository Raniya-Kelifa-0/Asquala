
"use client";

import { useState } from "react";
import { grades, user } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { CertificateView } from "@/components/certificate-view";
import { cn } from "@/lib/utils";

export default function GradesPage() {
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'bg-green-500 hover:bg-green-500';
    if (grade >= 80) return 'bg-blue-500 hover:bg-blue-500';
    if (grade >= 70) return 'bg-yellow-500 hover:bg-yellow-500';
    return 'bg-red-500 hover:bg-red-500';
  };

  const quarters = [...new Set(grades.map(g => g.quarter))].sort();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Grades & Results</h1>
          <p className="text-muted-foreground">
            View your academic performance and track your progress.
          </p>
        </div>
        <Dialog open={isCertificateOpen} onOpenChange={setIsCertificateOpen}>
          <DialogTrigger asChild>
             <Button>
                <Award className="mr-2 h-4 w-4" />
                Generate Certificate
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl p-0">
            <DialogHeader className="p-6 pb-0">
                <DialogTitle>Certificate of Achievement</DialogTitle>
                <DialogDescription>
                    Your certificate for the academic term. You can save or print this page.
                </DialogDescription>
            </DialogHeader>
             <CertificateView 
                studentName={user.name} 
                studentGrade={user.grade || 'N/A'}
                grades={grades}
             />
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {quarters.map(quarter => (
          <Card key={quarter}>
            <CardHeader>
              <CardTitle>{quarter}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead className="text-right">Final Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grades.filter(g => g.quarter === quarter).map((grade) => (
                    <TableRow key={grade.courseId}>
                      <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                      <TableCell className="text-right">
                        <Badge className={cn("text-white w-12 justify-center", getGradeColor(grade.grade))}>{grade.grade}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}


"use client";

import { useState, useMemo, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award, Loader2, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { ReportCardView } from "@/components/report-card-view";
import { cn } from "@/lib/utils";
import type { Grade, User } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";


const GradePageSkeleton = () => (
    <div className="space-y-8">
        <div className="flex justify-between items-center">
            <div>
                <Skeleton className="h-10 w-72 mb-2" />
                <Skeleton className="h-4 w-96" />
            </div>
            <Skeleton className="h-10 w-48" />
        </div>
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-10 w-40" />
                </div>
            </CardHeader>
            <CardContent>
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
    </div>
);


export default function GradesPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [reportCardStatus, setReportCardStatus] = useState<Record<string, boolean>>({});

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedQuarter, setSelectedQuarter] = useState<string>("Quarter 1");
  const [isReportCardOpen, setIsReportCardOpen] = useState(false);
  
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError("You must be logged in to view grades.");
        setIsLoading(false);
        return;
      }

      try {
        const sessionRes = await fetch('/api/auth/session', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!sessionRes.ok) throw new Error('Failed to fetch user session.');
        
        const { user } = await sessionRes.json();
        setCurrentUser(user);

        if (user && user.id) {
          const gradesRes = await fetch(`/api/grades/${user.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (!gradesRes.ok) throw new Error('Failed to fetch grades.');
          
          const gradesData = await gradesRes.json();
          setGrades(gradesData.grades);
          setReportCardStatus(gradesData.reportCardStatus);

          const availableQuarters = [...new Set(gradesData.grades.map((g: Grade) => g.quarter))].sort() as string[];
          if (availableQuarters.length > 0) {
            setSelectedQuarter(availableQuarters[0]);
          }
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);
  
  const allQuarters = useMemo(() => {
      if (grades.length === 0) return ["Quarter 1", "Quarter 2", "Quarter 3", "Quarter 4"];
      return [...new Set(grades.map(g => g.quarter))].sort();
  }, [grades]);

  const gradesForSelectedQuarter = useMemo(() => {
    return grades.filter(g => g.quarter === selectedQuarter);
  }, [selectedQuarter, grades]);
  
  const isReportCardApproved = reportCardStatus[selectedQuarter];
  const averageScore = gradesForSelectedQuarter.length > 0 ? gradesForSelectedQuarter.reduce((acc, g) => acc + g.grade, 0) / gradesForSelectedQuarter.length : 0;

  if (isLoading) {
    return <GradePageSkeleton />;
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    );
  }

  if (!currentUser) {
    return (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>Could not load user data. Please try logging in again.</AlertDescription>
        </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <div id="grades-header" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Grades & Results</h1>
          <p className="text-muted-foreground">
            View your academic performance by quarter and generate approved report cards.
          </p>
        </div>
        <div className="w-full md:w-auto">
          <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
            <SelectTrigger className="md:w-[180px]">
              <SelectValue placeholder="Select a quarter" />
            </SelectTrigger>
            <SelectContent>
              {allQuarters.map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Dialog open={isReportCardOpen} onOpenChange={setIsReportCardOpen}>
        <Card id="grades-quarter-card">
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                <CardTitle>{selectedQuarter}</CardTitle>
                 {gradesForSelectedQuarter.length > 0 ? (
                    <CardDescription>
                      Overall Average: <span className="font-bold text-primary">{averageScore.toFixed(1)}%</span>
                    </CardDescription>
                 ) : (
                    <CardDescription>No grades recorded for this quarter yet.</CardDescription>
                 )}
                </div>
                {isReportCardApproved && gradesForSelectedQuarter.length > 0 ? (
                    <DialogTrigger asChild>
                        <Button id="grades-report-card-button">
                            <Award className="mr-2 h-4 w-4" />
                            View Report Card
                        </Button>
                    </DialogTrigger>
                ) : (
                <Button disabled variant="outline">
                    Report Card Pending
                </Button>
                )}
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
                    {gradesForSelectedQuarter.length > 0 ? gradesForSelectedQuarter.map((grade) => (
                    <TableRow key={`${grade.courseid}-${grade.quarter}`}>
                        <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                        <TableCell className="text-right">
                        <Badge variant="outline" className="w-16 justify-center font-semibold">{grade.grade}</Badge>
                        </TableCell>
                    </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={2} className="text-center text-muted-foreground py-8">
                                No grades recorded for this quarter yet.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                </Table>
            </CardContent>
        </Card>

        <DialogContent className="max-w-4xl p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Report Card</DialogTitle>
            <DialogDescription>Official report card for {currentUser.name} for {selectedQuarter}.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[90vh]">
            <ReportCardView 
                student={currentUser}
                grades={gradesForSelectedQuarter}
                quarter={selectedQuarter}
                rank={{ position: 5, total: 25 }} // Mock rank data
                conduct="A" // Mock conduct data
            />
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

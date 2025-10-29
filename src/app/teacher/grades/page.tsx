
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ManageGradesDialog } from "@/components/manage-grades-dialog";
import type { User, Course, Assessment, StudentAssessment } from "@/lib/types";
import { users as mockUsers, courses as mockCourses, assessments as mockAssessments, studentAssessments as mockStudentAssessments } from "@/lib/data";

const GradebookSkeleton = () => (
  <div className="space-y-8">
    <div className="flex items-center justify-between">
      <div>
        <Skeleton className="h-10 w-48 mb-2" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80" />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><Skeleton className="h-5 w-48" /></TableHead>
              <TableHead><Skeleton className="h-5 w-24" /></TableHead>
              <TableHead><Skeleton className="h-5 w-24" /></TableHead>
              <TableHead><Skeleton className="h-5 w-32" /></TableHead>
              <TableHead><Skeleton className="h-5 w-32" /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-10 w-full" /></TableCell>
                <TableCell><Skeleton className="h-8 w-full" /></TableCell>
                <TableCell><Skeleton className="h-8 w-full" /></TableCell>
                <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                <TableCell><Skeleton className="h-10 w-24" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
);

export default function GradebookPage() {
  const { toast } = useToast();

  const [teacher, setTeacher] = useState<User | null>(null);
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedSection, setSelectedSection] = useState("all");
  const [selectedQuarter, setSelectedQuarter] = useState("Quarter 1");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isManageGradesOpen, setIsManageGradesOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

  const selectedCourse = useMemo(() => teacherCourses.find((c) => c.id === selectedCourseId), [teacherCourses, selectedCourseId]);

  const studentsInClass = useMemo(() => {
    if (!selectedCourseId || !allUsers.length || !selectedCourse) return [];
    
    const gradeStr = `Grade ${selectedCourse.grade}`;

    return allUsers.filter(
      (u) =>
        u.role === "student" &&
        u.grade === gradeStr &&
        (selectedSection === "all" || u.section === selectedSection)
    );
  }, [selectedCourseId, selectedCourse, allUsers, selectedSection]);
  
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Authentication failed. Please log in.");
        setIsLoading(false);
        return;
      }

      try {
        // Simulate a small delay for loading state
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Use mock data directly
        const users = mockUsers;
        const courses = mockCourses;
        
        const sessionRes = await fetch('/api/auth/session', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!sessionRes.ok) throw new Error('Session validation failed. Please log in again.');
        const { user: loggedInUser } = await sessionRes.json();
        if (!loggedInUser) throw new Error("Invalid token");

        setAllUsers(users);
        const currentTeacher = users.find((u: User) => (u.id === loggedInUser.id) && u.role === "teacher");
        if (!currentTeacher) throw new Error("Teacher not found");

        setTeacher(currentTeacher);
        
        const teacherClassesTaught = Array.isArray(currentTeacher.classestaught) ? currentTeacher.classestaught : [];
        const teacherSubjects = Array.isArray(currentTeacher.subjects) ? currentTeacher.subjects : [];

        const assignedCourses = courses.filter((c: Course) => {
            const courseGradeString = `Grade ${c.grade}`;
            const teachesGrade = teacherClassesTaught.some(taughtClass => taughtClass.startsWith(courseGradeString));
            const teachesSubject = teacherSubjects.includes(c.title);
            return teachesGrade && teachesSubject;
        });

        setTeacherCourses(assignedCourses);
        if (assignedCourses.length > 0) {
            setSelectedCourseId(assignedCourses[0].id);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  const calculateFinalScore = useCallback((studentId: string) => {
    const relevantAssessments = mockAssessments.filter(
      (asm) => asm.courseid === selectedCourseId && asm.quarter === selectedQuarter
    );
    const relevantScores = mockStudentAssessments.filter(
      (score) => score.userid === studentId && relevantAssessments.some(asm => asm.assessment_id === score.assessment_id)
    );

    const totalStudentScore = relevantScores.reduce((sum, score) => sum + score.student_score, 0);
    const totalMaxScore = relevantAssessments.reduce((sum, asm) => {
      // Only include max_score if the student has a score for it
      if (relevantScores.some(s => s.assessment_id === asm.assessment_id)) {
        return sum + asm.max_score;
      }
      return sum;
    }, 0);

    if (totalMaxScore === 0) return "N/A";

    return `${((totalStudentScore / totalMaxScore) * 100).toFixed(1)}%`;
  }, [selectedCourseId, selectedQuarter]);


  const courseOptions = useMemo(() => teacherCourses.map((c) => ({
    value: c.id,
    label: `${c.title} (Grade ${c.grade})`,
  })).sort((a,b) => a.label.localeCompare(b.label)), [teacherCourses]);

  const sectionOptions = useMemo(() => {
    if (!selectedCourse) return [];
    const gradeStr = `Grade ${selectedCourse.grade}`;
    const sections = allUsers
      .filter((u) => u.role === "student" && u.grade === gradeStr && u.section)
      .map((u) => u.section!);
    return Array.from(new Set(sections)).sort();
  }, [selectedCourse, allUsers]);


  const handleOpenManageGrades = (student: User) => {
    setSelectedStudent(student);
    setIsManageGradesOpen(true);
  };

  const handleGradesSaved = useCallback(() => {
    toast({ title: "Grades updated" });
    // No need to fetch, we can just re-render or assume mock data is updated in memory if dialog modifies it.
    // For this mock setup, closing the dialog is enough. A real app would refetch here.
  }, [toast]);
  
  if (isLoading) return <GradebookSkeleton />;

  if (error)
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Gradebook</h1>
          <p className="text-muted-foreground">Manage grades for your students.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
          <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
            <SelectTrigger className="w-full md:w-[250px]">
              <SelectValue placeholder="Select a course" />
            </SelectTrigger>
            <SelectContent>
              {courseOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedSection} onValueChange={setSelectedSection} disabled={!selectedCourseId}>
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Select section" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sections</SelectItem>
              {sectionOptions.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Select quarter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Quarter 1">Quarter 1</SelectItem>
              <SelectItem value="Quarter 2">Quarter 2</SelectItem>
              <SelectItem value="Quarter 3">Quarter 3</SelectItem>
              <SelectItem value="Quarter 4">Quarter 4</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedCourse ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {courseOptions.find((c) => c.value === selectedCourseId)?.label} -{" "}
              Section: {selectedSection === "all" ? "All" : selectedSection}
            </CardTitle>
            <CardDescription>
              Enter and update grades for {selectedQuarter}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead>Final Score</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentsInClass.length > 0 ? (
                  studentsInClass.map((student) => {
                    const finalScore = calculateFinalScore(student.id);
                    
                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarImage src={student.avatarurl || ""} />
                              <AvatarFallback>
                                {student.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{student.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {student.studentid}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{student.grade}</TableCell>
                        <TableCell>{student.section}</TableCell>
                        <TableCell className="text-center font-medium">
                           {finalScore}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            onClick={() => handleOpenManageGrades(student)}
                          >
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                   <TableRow>
                    <TableCell colSpan={5} className="py-16 text-center text-muted-foreground">
                      No students found for this class and section.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <p>Please select a course to view the gradebook.</p>
          </CardContent>
        </Card>
      )}

      {selectedStudent && selectedCourse && (
        <ManageGradesDialog
          key={`${selectedStudent.id}-${selectedCourse.id}-${selectedQuarter}`}
          open={isManageGradesOpen}
          onOpenChange={setIsManageGradesOpen}
          student={selectedStudent}
          course={selectedCourse}
          quarter={selectedQuarter}
          onGradesSaved={handleGradesSaved}
        />
      )}
    </div>
  );
}

    
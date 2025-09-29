

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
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
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import type { User, Course, Grade } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, AlertTriangle } from "lucide-react";
import jwt from 'jsonwebtoken';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ManageGradesDialog } from "@/components/manage-grades-dialog";

interface GradebookEntry {
    studentId: string;
    courseId: string;
    grade: number | null;
}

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
  
  // Data state
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [studentsInClass, setStudentsInClass] = useState<User[]>([]);
  const [gradebookData, setGradebookData] = useState<GradebookEntry[]>([]);

  // UI State
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedQuarter, setSelectedQuarter] = useState<string>('Quarter 1');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTeacher, setCurrentTeacher] = useState<User | null>(null);
  const [isManageGradesOpen, setIsManageGradesOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

  // Fetch initial teacher and course data
  useEffect(() => {
    const fetchInitialData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('authToken');
            if (!token) throw new Error("Authentication failed. Please log in.");
            
            const decodedToken = jwt.decode(token) as { id?: string; userId?: string; username?: string };
            const userIdentifier = decodedToken?.id || decodedToken?.userId || decodedToken?.username;
            if (!userIdentifier) throw new Error("Invalid token.");

            const [usersRes, coursesRes] = await Promise.all([
                fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } })
            ]);

            if (!usersRes.ok) throw new Error('Failed to fetch user data.');
            if (!coursesRes.ok) throw new Error('Failed to fetch course data.');
            
            const usersData = await usersRes.json();
            const coursesData = await coursesRes.json();
            
            const allUsers = Array.isArray(usersData) ? usersData : (usersData.users || []);
            const allCourses = Array.isArray(coursesData) ? coursesData : (coursesData.courses || []);
            
            setAllUsers(allUsers);
            
            const teacher = allUsers.find((u: User) => (u.id === userIdentifier || u.username === userIdentifier) && u.role === 'teacher');
            if (!teacher) throw new Error("Teacher profile not found.");

            setCurrentTeacher(teacher);
            
            const teacherClassesTaught = Array.isArray(teacher.classestaught) ? teacher.classestaught : [];
            const teacherSubjects = Array.isArray(teacher.subjects) ? teacher.subjects : [];

            const assignedCourses = allCourses.filter((course: Course) => {
                const gradeStr = `Grade ${course.grade}`;
                const teachesSubject = teacherSubjects.includes(course.title);
                const teachesGrade = teacherClassesTaught.some(c => c.startsWith(gradeStr));
                return teachesSubject && teachesGrade;
            });
            
            if (assignedCourses.length > 0) {
                setTeacherCourses(assignedCourses);
                if (!selectedCourseId) {
                  setSelectedCourseId(assignedCourses[0].id);
                }
            } else {
                 setError("You are not assigned to any courses. Please contact an administrator.");
            }

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };
    fetchInitialData();
  }, []);

  const courseOptions = useMemo(() => {
    return teacherCourses.map(course => ({
      value: course.id,
      label: `Grade ${course.grade} - ${course.title}`
    }));
  }, [teacherCourses]);

  const sectionOptions = useMemo(() => {
    if (!selectedCourseId || !allUsers.length) return [];
    
    const selectedCourse = teacherCourses.find(c => c.id === selectedCourseId);
    if (!selectedCourse) return [];
    
    const gradeStr = `Grade ${selectedCourse.grade}`;
    
    const sections = allUsers
      .filter(u => u.role === 'student' && u.grade === gradeStr && u.section)
      .map(u => u.section!);
      
    return [...new Set(sections)].sort();
  }, [selectedCourseId, teacherCourses, allUsers]);


  // Fetch students and grades when selected course or section changes
  useEffect(() => {
    if (!selectedCourseId || !allUsers.length) return;

    const fetchClassData = async () => {
        try {
            const selectedCourse = teacherCourses.find(c => c.id === selectedCourseId);
            if (!selectedCourse) return;

            const courseGrade = `Grade ${selectedCourse.grade}`;

            const students = allUsers.filter((u: User) => {
                if (u.role !== 'student' || u.grade !== courseGrade) return false;
                if (selectedSection === 'all') return true;
                return u.section === selectedSection;
            });

            setStudentsInClass(students);

            // Mock fetching grades for these students
            // In a real app, you would fetch from /api/grades?courseId=...&quarter=...
            const gradeData: GradebookEntry[] = students.map((student: User) => {
                // This is a placeholder. You would find the actual grade from a grades API response.
                const existingGrade = allUsers.find(g => g.id === student.id)?.averagescore;
                return {
                    studentId: student.id,
                    courseId: selectedCourseId,
                    grade: existingGrade || null,
                };
            });
            setGradebookData(gradeData);

        } catch (err: any) {
            setError(err.message);
        }
    };

    fetchClassData();
  }, [selectedCourseId, selectedSection, allUsers, teacherCourses]);
  
  useEffect(() => {
    // Reset section if it becomes invalid for the new course
    if (sectionOptions.length > 0 && !sectionOptions.includes(selectedSection) && selectedSection !== 'all') {
        setSelectedSection('all');
    }
  }, [sectionOptions, selectedSection]);

  const handleOpenManageGrades = (student: User) => {
    setSelectedStudent(student);
    setIsManageGradesOpen(true);
  };
  
  const handleGradesSaved = (studentId: string, finalGrade: number) => {
    setGradebookData(prevData =>
        prevData.map(entry =>
            entry.studentId === studentId && entry.courseId === selectedCourseId
                ? { ...entry, grade: finalGrade }
                : entry
        )
    );
    toast({ title: "Grades updated locally!" });
  };


  const selectedCourse = teacherCourses.find(c => c.id === selectedCourseId);

  if (isLoading) {
    return <GradebookSkeleton />;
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Gradebook</h1>
          <p className="text-muted-foreground">
            Manage grades for your students.
          </p>
        </div>
        {courseOptions.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
                <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                    <SelectTrigger className="w-full md:w-[250px]">
                        <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                    <SelectContent>
                        {courseOptions.map(option => (
                            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                 <Select value={selectedSection} onValueChange={setSelectedSection} disabled={sectionOptions.length === 0}>
                    <SelectTrigger className="w-full md:w-[150px]">
                        <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Sections</SelectItem>
                        {sectionOptions.map(section => (
                            <SelectItem key={section} value={section}>{section}</SelectItem>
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
        )}
      </div>

      {selectedCourse ? (
        <Card>
            <CardHeader>
                <CardTitle>{courseOptions.find(c=>c.value === selectedCourseId)?.label} - Section: {selectedSection === 'all' ? 'All' : selectedSection}</CardTitle>
                <CardDescription>Enter and update student grades for this class for {selectedQuarter}.</CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead className="w-[150px]">Final Score</TableHead>
                    <TableHead className="w-[150px] text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {studentsInClass.map((student) => {
                    const gradeEntry = gradebookData.find(g => g.studentId === student.id && g.courseId === selectedCourseId);

                    return (
                        <TableRow key={student.id}>
                            <TableCell>
                            <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                    <AvatarImage src={student.avatarurl || ''} alt={student.name} data-ai-hint="user avatar" />
                                    <AvatarFallback>{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-medium">{student.name}</p>
                                    <p className="text-sm text-muted-foreground">{student.email}</p>
                                </div>
                            </div>
                            </TableCell>
                            <TableCell>{student.grade}</TableCell>
                            <TableCell>{student.section}</TableCell>
                            <TableCell className="font-medium text-center">
                                {gradeEntry?.grade !== null && gradeEntry?.grade !== undefined ? `${gradeEntry.grade}%` : 'N/A'}
                            </TableCell>
                            <TableCell className="text-right">
                               <Button variant="outline" onClick={() => handleOpenManageGrades(student)}>Manage</Button>
                            </TableCell>
                        </TableRow>
                    );
                })}
                </TableBody>
            </Table>
            {studentsInClass.length === 0 && (
                    <div className="text-center py-16 text-muted-foreground">
                        <p>No students found for this class and subject selection.</p>
                    </div>
                )}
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

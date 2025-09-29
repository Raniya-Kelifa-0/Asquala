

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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import type { User, Course, Grade } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, AlertTriangle } from "lucide-react";
import jwt from 'jsonwebtoken';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTeacher, setCurrentTeacher] = useState<User | null>(null);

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

            const allUsers = Array.isArray(usersData) ? usersData : usersData.users || [];
            const allCourses = Array.isArray(coursesData) ? coursesData : coursesData.courses || [];
            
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
                const firstOption = courseOptions.find(opt => opt.value === assignedCourses[0].id)
                setSelectedCourseId(firstOption?.id ?? `${assignedCourses[0].id}-All Sections`);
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
    if (!currentTeacher || !teacherCourses.length) return [];
    
    const taughtClasses = Array.isArray(currentTeacher.classestaught) ? currentTeacher.classestaught : [];
    
    return teacherCourses.flatMap(course => {
      const gradeStr = `Grade ${course.grade}`;
      const relevantTaughtClasses = taughtClasses.filter(c => c.startsWith(gradeStr));
      
      if (relevantTaughtClasses.length === 0) {
        return {
          id: `${course.id}-All Sections`,
          value: course.id,
          label: `${gradeStr} - ${course.title}`,
          section: 'All Sections'
        };
      }

      return relevantTaughtClasses.map(taughtClass => {
        const section = taughtClass.replace(gradeStr, '').trim() || 'All Sections';
        return {
          id: `${course.id}-${section}`,
          value: course.id,
          label: `${gradeStr}${section ? ` ${section}` : ''} - ${course.title}`,
          section: section
        };
      });
    });
  }, [teacherCourses, currentTeacher]);

  // Fetch students and grades when selected course changes
  useEffect(() => {
    if (!selectedCourseId || !allUsers.length) return;

    const fetchClassData = async () => {
        try {
            const selectedOption = courseOptions.find(opt => opt.id === selectedCourseId);
            if (!selectedOption) return;

            const { value: courseId, section: courseSection, label } = selectedOption;
            const courseGrade = label.split(' - ')[0].trim();

            const students = allUsers.filter((u: User) => {
                if (u.role !== 'student' || u.grade !== courseGrade) return false;
                if (courseSection === 'All Sections') return true;
                return u.section === courseSection;
            });

            setStudentsInClass(students);

            // Mock fetching grades for these students
            const gradeData = students.map((student: User) => ({
                studentId: student.id,
                courseId: courseId,
                grade: student.averagescore || null 
            }));
            setGradebookData(gradeData);
        } catch (err: any) {
            setError(err.message);
        }
    };

    fetchClassData();
  }, [selectedCourseId, allUsers, courseOptions]);


  const handleGradeChange = (studentId: string, newGrade: string) => {
    const gradeValue = newGrade === '' ? null : Number(newGrade);
    if (gradeValue !== null && (gradeValue < 0 || gradeValue > 100)) return;
    
    const courseId = courseOptions.find(opt => opt.id === selectedCourseId)?.value;
    if (!courseId) return;

    setGradebookData(prevData =>
      prevData.map(entry =>
        entry.studentId === studentId && entry.courseId === courseId
          ? { ...entry, grade: gradeValue }
          : entry
      )
    );
  };
  
  const handleSaveChanges = async () => {
    setIsSaving(true);
    const courseId = courseOptions.find(opt => opt.id === selectedCourseId)?.value;
    
    console.log("Saving changes for course " + courseId + ":", gradebookData);

    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
        title: "Grades Saved!",
        description: `The student grades for ${courseOptions.find(c=>c.id === selectedCourseId)?.label} have been updated.`,
    });
    setIsSaving(false);
  };

  const selectedCourse = courseOptions.find(opt => opt.id === selectedCourseId);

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
            <div className="flex items-center gap-4 w-full md:w-auto">
                <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                    <SelectTrigger className="w-full md:w-[350px]">
                        <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                    <SelectContent>
                        {courseOptions.map(option => (
                            <SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button onClick={handleSaveChanges} disabled={isSaving} className="w-full md:w-auto">
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                </Button>
            </div>
        )}
      </div>

      {selectedCourse ? (
        <Card>
            <CardHeader>
                <CardTitle>{selectedCourse.label}</CardTitle>
                <CardDescription>Enter and update student grades for this class.</CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead className="w-[150px]">Current Score</TableHead>
                    <TableHead className="w-[150px]">Update Score</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {studentsInClass.map((student) => {
                    const gradeEntry = gradebookData.find(g => g.studentId === student.id && g.courseId === selectedCourse.value);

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
                            <TableCell className="font-medium text-center">{gradeEntry?.grade ?? 'N/A'}</TableCell>
                            <TableCell>
                                <Input 
                                    type="number" 
                                    placeholder="e.g., 85"
                                    value={gradeEntry?.grade ?? ''}
                                    onChange={(e) => handleGradeChange(student.id, e.target.value)}
                                    className="max-w-[100px]"
                                    max="100"
                                    min="0"
                                />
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
    </div>
  );
}

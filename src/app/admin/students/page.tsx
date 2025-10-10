
'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusCircle, Users, Search, MoreHorizontal, FileUp, Download, Edit, UserCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { NewStudentDialog } from '@/components/new-student-dialog';
import { Badge } from '@/components/ui/badge';
import type { User } from '@/lib/types';
import { ProtectedText } from '@/components/protected-text';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from '@/hooks/use-toast';
import { EditStudentDialog } from '@/components/edit-student-dialog';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';


const UserTableSkeleton = () => (
    <div className="space-y-4">
        {[...Array(2)].map((_, i) => (
            <div key={i} className="border rounded-lg p-4">
                <Skeleton className="h-8 w-1/3 mb-4" />
                <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            </div>
        ))}
    </div>
);

// Define a new type for the grouped structure
type GroupedStudents = {
  [grade: string]: {
    [section: string]: {
      students: User[];
      averageScore: number;
      homeroomTeacher?: string;
    };
  };
};

const StudentActions = ({ student, onEdit, onDelete }: { student: User, onEdit: (student: User) => void, onDelete: (studentId: string) => void }) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onEdit(student)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive"
            onSelect={() => setIsDeleteDialogOpen(true)}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the student account for <strong>{student.name}</strong> and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => onDelete(student.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};


export default function AdminStudentsPage() {
  const [groupedStudents, setGroupedStudents] = useState<GroupedStudents>({});
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNewStudentDialogOpen, setIsNewStudentDialogOpen] = useState(false);
  const [isEditStudentDialogOpen, setIsEditStudentDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  const fetchAndGroupStudents = async (signal?: AbortSignal) => {
      try {
        if (!signal) setIsLoading(true);
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error('Authentication token not found.');

        const response = await fetch('/api/users', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
          signal,
          cache: 'no-store',
        });

        if (response.status === 403) {
          throw new Error('Access denied. Your account may not have administrator privileges to view all users.');
        }
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        const usersData = Array.isArray(data) ? data : data.users;
        
        if (!Array.isArray(usersData)) {
          throw new Error("Unexpected data format from API");
        }
        setAllUsers(usersData);
        const studentUsers = usersData.filter((user: User) => user.role === 'student');
        const teacherUsers = usersData.filter((user: User) => user.role === 'teacher');

        // Initialize with all grades from 1 to 12
        const allGradesGrouped: GroupedStudents = {};
        for (let i = 1; i <= 12; i++) {
          allGradesGrouped[`Grade ${i}`] = {};
        }

        const grouped = studentUsers.reduce((acc: GroupedStudents, student: User) => {
            const grade = student.grade || 'Ungraded';
            const section = student.section || 'Unassigned';

            if (!acc[grade]) acc[grade] = {};
            if (!acc[grade][section]) acc[grade][section] = { students: [], averageScore: 0 };
            
            acc[grade][section].students.push(student);
            return acc;
        }, allGradesGrouped);

        for (const grade in grouped) {
            for (const section in grouped[grade]) {
                const sectionData = grouped[grade][section];
                const totalScore = sectionData.students.reduce((sum, s) => sum + (s.averagescore || 0), 0);
                const avg = sectionData.students.length > 0 ? totalScore / sectionData.students.length : 0;
                sectionData.averageScore = parseFloat(avg.toFixed(2));
                
                const homeroomTeacher = teacherUsers.find(
                  (t) => t.homeroom_grade === grade && t.homeroom_section === section
                );
                sectionData.homeroomTeacher = homeroomTeacher?.name || 'Unassigned';
            }
        }
        
        const sortedGrades = Object.keys(grouped).sort((a, b) => {
            const gradeA = parseInt(a.replace(/\D/g, ''));
            const gradeB = parseInt(b.replace(/\D/g, ''));
            return (isNaN(gradeA) ? 999 : gradeA) - (isNaN(gradeB) ? 999 : gradeB);
        });

        const sortedGroupedStudents: GroupedStudents = {};
        for (const grade of sortedGrades) {
            const sections = grouped[grade];
            const sortedSections: { [section: string]: any } = {};
            Object.keys(sections).sort().forEach(sectionKey => {
                sortedSections[sectionKey] = sections[sectionKey];
            });
            sortedGroupedStudents[grade] = sortedSections;
        }


        setGroupedStudents(sortedGroupedStudents);
        
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error("Fetch error details:", err);
          setError(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

  useEffect(() => {
    const controller = new AbortController();
    fetchAndGroupStudents(controller.signal);
    return () => {
      controller.abort();
    };
  }, []);

  const teachers = useMemo(() => allUsers.filter(u => u.role === 'teacher'), [allUsers]);

  const filteredGroupedStudents = useMemo(() => {
    if (!searchTerm) return groupedStudents;

    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered: GroupedStudents = {};

    for (const grade in groupedStudents) {
      const sections = groupedStudents[grade];
      let gradeHasMatches = false;

      for (const section in sections) {
        const sectionData = sections[section];
        const studentMatches = (student: User) => {
            const nameMatch = student.name?.toLowerCase().includes(lowercasedFilter);
            const phoneNumbers = student.guardian_phone_number;
            const phoneMatch = Array.isArray(phoneNumbers) 
                ? phoneNumbers.some(p => p?.includes(searchTerm))
                : typeof phoneNumbers === 'string' && phoneNumbers.includes(searchTerm);
            return nameMatch || phoneMatch;
        };

        const filteredStudents = sectionData.students.filter(studentMatches);

        if (filteredStudents.length > 0) {
          if (!filtered[grade]) filtered[grade] = {};
          if (!filtered[grade][section]) filtered[grade][section] = { ...sectionData, students: [] };
          filtered[grade][section].students = filteredStudents;
          gradeHasMatches = true;
        }
      }
      if (!gradeHasMatches) {
         // If a grade should be shown even if empty when searching, initialize it
         if (grade.toLowerCase().includes(lowercasedFilter) && !filtered[grade]) {
           filtered[grade] = {};
         }
      }
    }
    return filtered;
  }, [searchTerm, groupedStudents]);

  const handleStudentAdded = () => fetchAndGroupStudents();
  const handleStudentUpdated = () => fetchAndGroupStudents();
  
  const handleEditClick = (student: User) => {
    setSelectedStudent(student);
    setIsEditStudentDialogOpen(true);
  };

  const handleDeleteStudent = async (studentId: string) => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error('Authentication token not found.');

      const response = await fetch(`/api/users/${studentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete student');
      }
      
      toast({
        title: "Student Deleted",
        description: "The student has been successfully removed from the system.",
      });

      fetchAndGroupStudents();

    } catch (err: any) {
      console.error("Delete error:", err);
      toast({
        title: "Error",
        description: `Could not delete student: ${err.message}`,
        variant: "destructive",
      });
    }
  };

   const handleDownloadTemplate = () => {
    const csvHeader = "name,grade,section,homeroomTeacher,guardianPhoneNumber\n";
    const csvExample = "John Doe,Grade 6,A,Dr. Evelyn Reed,0912345678\n";
    const csvContent = csvHeader + csvExample;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute("download", "student_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fileInput = (event.target as HTMLFormElement).elements.namedItem('student-file') as HTMLInputElement;
    if (!fileInput.files?.length) {
        toast({ title: "No file selected", description: "Please select a CSV file to import.", variant: "destructive" });
        return;
    }
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch('/api/register-bulk', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to import students');
        
        toast({
            title: "Import Successful",
            description: `${result.successful} students imported. ${result.failed} failed.`,
        });
        setIsImportDialogOpen(false);
        fetchAndGroupStudents();
    } catch (err: any) {
        toast({
            title: "Import Failed",
            description: err.message,
            variant: "destructive",
        });
    }
  };
  
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-800';
    if (score >= 75) return 'bg-blue-100 text-blue-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const hasContent = useMemo(() => {
    return Object.values(filteredGroupedStudents).some(sections => Object.keys(sections).length > 0);
  }, [filteredGroupedStudents]);

  return (
    <div className="space-y-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div id="students-page-header">
                <h1 className="text-3xl font-bold font-headline">Students</h1>
                <p className="text-muted-foreground">Manage student enrollment and view class performance.</p>
            </div>
            <div id="students-page-actions" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
              <div className="relative flex-grow">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search by name or phone..."
                    className="w-full appearance-none bg-background pl-8 shadow-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
               <div className="flex items-center gap-2">
                 <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                  <DialogTrigger asChild>
                      <Button variant="outline" className="flex-grow">
                          <FileUp className="mr-2 h-4 w-4" />
                          Import
                      </Button>
                  </DialogTrigger>
                  <DialogContent>
                      <DialogHeader>
                          <DialogTitle>Import Students via CSV</DialogTitle>
                          <DialogDescription>
                              Upload a CSV file to enroll multiple students at once.
                          </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleImportSubmit}>
                          <div className="grid gap-4 py-4">
                              <div className="flex flex-col gap-2 p-4 rounded-lg border bg-muted/50">
                                  <p className="text-sm text-muted-foreground">
                                      Ensure your file has columns for: <strong>name</strong>, <strong>grade</strong>, <strong>section</strong>, <strong>homeroomTeacher</strong>, and <strong>guardianPhoneNumber</strong>.
                                  </p>
                                  <Button type="button" variant="secondary" onClick={handleDownloadTemplate}>
                                      <Download className="mr-2 h-4 w-4"/>
                                      Download Template
                                  </Button>
                              </div>
                              <div className="grid w-full max-w-sm items-center gap-1.5 pt-4">
                                  <Label htmlFor="student-file">Student CSV File</Label>
                                  <Input id="student-file" name="student-file" type="file" accept=".csv" required />
                              </div>
                          </div>
                          <DialogFooter>
                              <Button type="submit">Upload and Enroll</Button>
                          </DialogFooter>
                      </form>
                  </DialogContent>
                </Dialog>
                <Button onClick={() => setIsNewStudentDialogOpen(true)} className="flex-grow">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Student
                </Button>
              </div>
            </div>
        </div>

        <NewStudentDialog
            open={isNewStudentDialogOpen}
            onOpenChange={setIsNewStudentDialogOpen}
            onStudentAdded={handleStudentAdded}
        />
        
        {selectedStudent && (
             <EditStudentDialog
                open={isEditStudentDialogOpen}
                onOpenChange={setIsEditStudentDialogOpen}
                student={selectedStudent}
                onStudentUpdated={handleStudentUpdated}
            />
        )}
        
        {isLoading ? (
          <UserTableSkeleton />
        ) : error ? (
          <div className="text-center text-destructive bg-card rounded-lg p-8">
            <p>Error: {error}</p>
            <p className="text-sm text-muted-foreground mt-2">Please check the console for more details.</p>
          </div>
        ) : (
          <Accordion type="multiple" className="w-full space-y-6" defaultValue={Object.keys(filteredGroupedStudents)}>
            {Object.entries(filteredGroupedStudents).map(([grade, sections], gradeIndex) => (
              <AccordionItem value={grade} key={grade} className="border-none" id={`students-grade-accordion-${gradeIndex}`}>
                <AccordionTrigger className="text-2xl font-bold font-headline px-4 py-3 bg-muted rounded-lg hover:no-underline">
                  {grade}
                </AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                  {Object.keys(sections).length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(sections).map(([section, data]) => (
                        <Accordion key={section} type="single" collapsible className="w-full">
                          <Card>
                            <AccordionItem value={`item-${section}`} className="border-b-0">
                              <AccordionTrigger className="hover:no-underline p-4">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-2">
                                  <div className="text-left">
                                    <h4 className="font-semibold text-lg">Section: {section}</h4>
                                    <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                      <UserCheck className="h-4 w-4" />
                                      {data.homeroomTeacher}
                                    </p>
                                  </div>
                                  <div className="flex sm:flex-col items-end gap-2 text-right w-full sm:w-auto">
                                    <Badge className={cn("text-base font-bold", getScoreColor(data.averageScore))}>
                                      {data.averageScore}% avg
                                    </Badge>
                                    <p className="text-xs text-muted-foreground">{data.students.length} students</p>
                                  </div>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-2 pb-2">
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Name</TableHead>
                                      <TableHead className="hidden sm:table-cell">Guardian Phone</TableHead>
                                      <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {data.students.map((student) => (
                                      <TableRow key={student.id}>
                                        <TableCell>
                                          <div className="font-medium">{student.name}</div>
                                          <div className="text-xs text-muted-foreground">{student.averagescore || 'N/A'}%</div>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                          <ProtectedText text={
                                              Array.isArray(student.guardian_phone_number) 
                                              ? student.guardian_phone_number.join(', ') 
                                              : student.guardian_phone_number
                                          } />
                                        </TableCell>
                                        <TableCell className="text-right">
                                          <StudentActions
                                            student={student}
                                            onEdit={handleEditClick}
                                            onDelete={handleDeleteStudent}
                                          />
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </AccordionContent>
                            </AccordionItem>
                          </Card>
                        </Accordion>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground bg-card rounded-lg">
                      <p>No students enrolled in this grade yet.</p>
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
        {!hasContent && !isLoading && !error && (
            <div className="text-center py-16 text-muted-foreground bg-card rounded-lg">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
                  {searchTerm ? 'No Students Found' : 'No students found'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm ? 'Try adjusting your search term.' : 'Get started by adding a new student.'}
                </p>
            </div>
        )}
    </div>
  );
}

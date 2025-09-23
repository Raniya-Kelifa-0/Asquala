
'use client';

import { useState, useEffect, useMemo } from 'react';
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusCircle, Users, Search, MoreHorizontal, FileUp, Download, Edit } from "lucide-react";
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
import { EditHomeroomTeacherDialog } from '@/components/edit-homeroom-teacher-dialog';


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
  const [isEditTeacherDialogOpen, setIsEditTeacherDialogOpen] = useState(false);
  const [selectedSectionForTeacherEdit, setSelectedSectionForTeacherEdit] = useState<{grade: string; section: string; students: User[]} | null>(null);

  const fetchAndGroupStudents = async (signal?: AbortSignal) => {
      try {
        // Do not set loading to true on refetch
        if (!signal) setIsLoading(true);
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error('Authentication token not found.');

        const response = await fetch('/api/users', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
          signal,
          cache: 'no-store', // Ensure fresh data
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

        // Grouping logic
        const grouped = studentUsers.reduce((acc: GroupedStudents, student: User) => {
            const grade = student.grade || 'Ungraded';
            const section = student.section || 'Unassigned';

            if (!acc[grade]) {
                acc[grade] = {};
            }
            if (!acc[grade][section]) {
                acc[grade][section] = { students: [], averageScore: 0 };
            }
            acc[grade][section].students.push(student);
            return acc;
        }, {});

        // Calculate average scores and ensure consistent homeroom teacher
        for (const grade in grouped) {
            for (const section in grouped[grade]) {
                const sectionData = grouped[grade][section];
                const totalScore = sectionData.students.reduce((sum, s) => sum + (s.averageScore || 0), 0);
                const avg = sectionData.students.length > 0 ? totalScore / sectionData.students.length : 0;
                sectionData.averageScore = parseFloat(avg.toFixed(2));
                // Find the first student with a teacher to represent the section
                const teacherName = sectionData.students.find(s => s.homeroomTeacher)?.homeroomTeacher;
                sectionData.homeroomTeacher = teacherName || 'Unassigned';
            }
        }
        
        // Sort grades numerically
        const sortedGrades = Object.keys(grouped).sort((a, b) => {
            const gradeA = parseInt(a.replace(/\D/g, ''));
            const gradeB = parseInt(b.replace(/\D/g, ''));
            return (isNaN(gradeA) ? 999 : gradeA) - (isNaN(gradeB) ? 999 : gradeB);
        });

        const sortedGroupedStudents: GroupedStudents = {};
        for (const grade of sortedGrades) {
            sortedGroupedStudents[grade] = grouped[grade];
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
    if (!searchTerm) {
      return groupedStudents;
    }

    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered: GroupedStudents = {};

    for (const grade in groupedStudents) {
      for (const section in groupedStudents[grade]) {
        const sectionData = groupedStudents[grade][section];
        const filteredStudents = sectionData.students.filter(student =>
          student.name?.toLowerCase().includes(lowercasedFilter) ||
          student.guardian_phone_number?.includes(searchTerm)
        );

        if (filteredStudents.length > 0) {
          if (!filtered[grade]) {
            filtered[grade] = {};
          }
          if (!filtered[grade][section]) {
            filtered[grade][section] = { ...sectionData, students: [] };
          }
          filtered[grade][section].students = filteredStudents;
        }
      }
    }
    return filtered;
  }, [searchTerm, groupedStudents]);

  const handleStudentAdded = () => {
    fetchAndGroupStudents(); // Refetch all data
  };
  
  const handleStudentUpdated = () => {
    fetchAndGroupStudents(); // Refetch all data
  };
  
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
        headers: {
          'Authorization': `Bearer ${token}`,
        },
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
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData,
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || 'Failed to import students');
        }
        toast({
            title: "Import Successful",
            description: `${result.successful} students imported. ${result.failed} failed.`,
        });
        setIsImportDialogOpen(false);
        fetchAndGroupStudents(); // Refresh the student list
    } catch (err: any) {
        toast({
            title: "Import Failed",
            description: err.message,
            variant: "destructive",
        });
    }
  };

  const handleEditHomeroomTeacher = (grade: string, section: string, students: User[]) => {
    setSelectedSectionForTeacherEdit({ grade, section, students });
    setIsEditTeacherDialogOpen(true);
  };


  return (
    <div className="space-y-8">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-3xl font-bold font-headline">Students</h1>
                <p className="text-muted-foreground">Manage student enrollment and view class performance.</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search by name or phone..."
                    className="w-full appearance-none bg-background pl-8 shadow-none md:w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
               <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline">
                        <FileUp className="mr-2 h-4 w-4" />
                        Import Students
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
              <Button onClick={() => setIsNewStudentDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Student
              </Button>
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
        
        {selectedSectionForTeacherEdit && (
            <EditHomeroomTeacherDialog
                open={isEditTeacherDialogOpen}
                onOpenChange={setIsEditTeacherDialogOpen}
                sectionData={selectedSectionForTeacherEdit}
                teachers={teachers}
                onTeacherUpdated={handleStudentUpdated} // re-fetch all students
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
          <Accordion type="multiple" className="space-y-4" defaultValue={Object.keys(filteredGroupedStudents)}>
            {Object.entries(filteredGroupedStudents).map(([grade, sections]) => (
                <Card key={grade}>
                    <CardHeader>
                        <CardTitle>{grade}</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <Accordion type="multiple" className="space-y-2">
                         {Object.entries(sections).map(([section, data]) => (
                            <AccordionItem key={section} value={section} className="border rounded-lg px-4">
                               <div className="flex items-center justify-between w-full pr-4 py-4">
                                  <AccordionTrigger className="w-full">
                                      <div className='flex items-center justify-between w-full'>
                                          <div className="text-left space-y-1">
                                              <h4 className="font-semibold">Section: {section} ({data.students.length} students)</h4>
                                              <p className="text-sm text-muted-foreground">Homeroom Teacher: {data.homeroomTeacher}</p>
                                          </div>
                                          <div className='text-right'>
                                              <p className="text-sm text-muted-foreground">Semester Average</p>
                                              <Badge variant="secondary" className="text-base">{data.averageScore}%</Badge>
                                          </div>
                                      </div>
                                  </AccordionTrigger>
                                  <Button variant="ghost" size="icon" onClick={() => handleEditHomeroomTeacher(grade, section, data.students)} className="ml-4 flex-shrink-0">
                                      <Edit className="h-4 w-4" />
                                  </Button>
                               </div>
                               <AccordionContent>
                                    <Table>
                                        <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Guardian Phone</TableHead>
                                            <TableHead>Section</TableHead>
                                            <TableHead className='text-right'>Average Score</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                        {data.students.map((student) => (
                                            <TableRow key={student.id}>
                                            <TableCell className="font-medium">{student.name}</TableCell>
                                            <TableCell>{student.email || 'N/A'}</TableCell>
                                            <TableCell>
                                                <ProtectedText text={student.guardian_phone_number} />
                                            </TableCell>
                                            <TableCell>{student.section}</TableCell>
                                            <TableCell className="text-right">{student.averageScore || 'N/A'}%</TableCell>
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
                         ))}
                       </Accordion>
                    </CardContent>
                </Card>
            ))}
          </Accordion>
        )}
        {Object.keys(filteredGroupedStudents).length === 0 && !isLoading && !error && (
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

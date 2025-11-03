
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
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
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from '@/components/ui/button';
import { PlusCircle, FileUp, Download, MoreHorizontal, Search, Users, Phone, Mail, Home } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { NewTeacherDialog } from '@/components/new-teacher-dialog';
import { EditTeacherDialog } from '@/components/edit-teacher-dialog';
import type { User } from '@/lib/types';
import { ProtectedText } from '@/components/protected-text';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


const UserTableSkeleton = () => (
    <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64 mt-1" />
            </div>
            <div className="flex items-center gap-2">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-32" />
            </div>
        </CardHeader>
        <CardContent>
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead><Skeleton className="h-5 w-32" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-48" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-full" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
    </Card>
);

const TeacherActions = ({ teacher, onEdit, onDelete }: { teacher: User, onEdit: (teacher: User) => void, onDelete: (teacher: User) => void }) => (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => onEdit(teacher)}>Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onSelect={() => onDelete(teacher)}>Delete</DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
);

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNewTeacherDialogOpen, setIsNewTeacherDialogOpen] = useState(false);
  const [isEditTeacherDialogOpen, setIsEditTeacherDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);
  const [teacherToDelete, setTeacherToDelete] = useState<User | null>(null);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const router = useRouter();

  const fetchTeachers = async (signal?: AbortSignal) => {
    try {
      if (!signal) setIsLoading(true);
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Authentication token not found. Please login again.');
      }

      const response = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` },
        signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        const errorMessage = errorData.error || `Failed to fetch users. Status: ${response.status}`;
        
        if (errorMessage.toLowerCase().includes('invalid token')) {
            toast({
                title: "Session Expired",
                description: "Your session has expired. Please log in again.",
                variant: "destructive",
            });
            localStorage.removeItem('authToken');
            router.push('/login');
        }
        throw new Error(errorMessage);
      }
      const data = await response.json();
      const usersData = Array.isArray(data) ? data : data.users;

      if (!Array.isArray(usersData)) {
          throw new Error("Unexpected data format from API.");
      }

      const teacherUsers = usersData.filter(user => user.role === 'teacher');
      setTeachers(teacherUsers);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error("An error occurred while fetching teachers:", err);
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchTeachers(controller.signal);
    return () => controller.abort();
  }, []);
  
  const handleTeacherAdded = () => fetchTeachers();
  const handleTeacherUpdated = () => fetchTeachers();

  const handleEditClick = (teacher: User) => {
    setSelectedTeacher(teacher);
    setIsEditTeacherDialogOpen(true);
  };

  const handleDeleteClick = (teacher: User) => {
    setTeacherToDelete(teacher);
  };

  const confirmDelete = async () => {
    if (!teacherToDelete) return;

    try {
      const token = localStorage.getItem('authToken');
      if (!token) throw new Error('Authentication token not found.');
      
      const response = await fetch(`/api/users/${teacherToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete teacher');
      }

      toast({
        title: "Teacher Deleted",
        description: `Successfully removed ${teacherToDelete.name} from the system.`,
      });
      fetchTeachers();
    } catch (err: any) {
       toast({
        title: "Error",
        description: `Could not delete teacher: ${err.message}`,
        variant: "destructive",
      });
    } finally {
      setTeacherToDelete(null);
    }
  };

  const filteredTeachers = useMemo(() => {
    if (!searchTerm) return teachers;
    const lowercasedFilter = searchTerm.toLowerCase();
    return teachers.filter(teacher =>
      teacher.name?.toLowerCase().includes(lowercasedFilter) ||
      teacher.phone_number?.includes(searchTerm)
    );
  }, [searchTerm, teachers]);

  const handleDownloadTemplate = () => {
    const csvHeader = "name,email,phoneNumber,subjects,classesTaught,isHomeroomTeacher,homeroomGrade,homeroomSection\n";
    const csvExample = "Jane Doe,j.doe@example.com,0911223344,\"Physics,Chemistry\",\"Grade 9A,Grade 10B\",TRUE,Grade 9,A\n";
    const csvContent = csvHeader + csvExample;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute("download", "teacher_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fileInput = (event.target as HTMLFormElement).elements.namedItem('teacher-file') as HTMLInputElement;
    if (!fileInput.files?.length) {
        toast({ title: "No file selected", description: "Please select a CSV file to import.", variant: "destructive" });
        return;
    }
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch('/api/register-teacher-bulk', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to import teachers');
        
        toast({
            title: "Import Successful",
            description: `${result.successful} teachers imported. ${result.failed} failed.`,
        });
        setIsImportDialogOpen(false);
        fetchTeachers();
    } catch (err: any) {
        toast({
            title: "Import Failed",
            description: err.message,
            variant: "destructive",
        });
    }
  };

  if (isLoading) {
    return <UserTableSkeleton />;
  }

  return (
    <>
    <Card>
      <CardHeader id="teachers-page-header" className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
            <CardTitle>Manage Teachers</CardTitle>
            <CardDescription className="mt-1">Manage teacher profiles, subjects, and class assignments.</CardDescription>
        </div>
        <div id="teachers-page-actions" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
             <div className="relative flex-grow">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search teachers by name or phone..."
                    className="w-full appearance-none bg-background pl-8 shadow-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
              </div>
            <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline">
                        <FileUp className="mr-2 h-4 w-4" />
                        Import
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Import Teachers via CSV</DialogTitle>
                        <DialogDescription>
                            Upload a CSV file to add multiple teachers at once.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleImportSubmit}>
                        <div className="grid gap-4 py-4">
                            <div className="flex flex-col gap-2 p-4 rounded-lg border bg-muted/50">
                                <p className="text-sm text-muted-foreground">
                                    Your file needs columns for: <strong>name</strong>, <strong>email</strong>, <strong>phoneNumber</strong>, <strong>subjects</strong> (comma-separated), <strong>classesTaught</strong> (comma-separated). Optionally, add <strong>isHomeroomTeacher</strong> (TRUE/FALSE), <strong>homeroomGrade</strong>, and <strong>homeroomSection</strong>.
                                </p>
                                <Button type="button" variant="secondary" onClick={handleDownloadTemplate}>
                                    <Download className="mr-2 h-4 w-4"/>
                                    Download Template
                                </Button>
                            </div>
                            <div className="grid w-full max-w-sm items-center gap-1.5 pt-4">
                                <Label htmlFor="teacher-file">Teacher CSV File</Label>
                                <Input id="teacher-file" name="teacher-file" type="file" accept=".csv" required />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit">Upload and Add Teachers</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <Button onClick={() => setIsNewTeacherDialogOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Teacher
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error ? (
          <div className="text-center text-destructive">
            <p>Error: {error}</p>
            <p className="text-sm text-muted-foreground mt-2">Please check the console for more details.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div id="teachers-list-table" className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Homeroom</TableHead>
                    <TableHead>Subjects</TableHead>
                    <TableHead>Classes Taught</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTeachers.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell className="font-medium">{teacher.name}</TableCell>
                      <TableCell>
                        <div className="text-sm">{teacher.email}</div>
                        <div className="text-xs text-muted-foreground">
                           <ProtectedText text={teacher.phone_number} />
                        </div>
                      </TableCell>
                      <TableCell>
                        {teacher.homeroom_grade && teacher.homeroom_section ? (
                            <span>{teacher.homeroom_grade}, Section {teacher.homeroom_section}</span>
                        ) : (
                            <span className="text-muted-foreground">Not Assigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                            {Array.isArray(teacher.subjects) && teacher.subjects.map(subject => <Badge key={subject} variant="secondary">{subject}</Badge>)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                            {Array.isArray(teacher.classestaught) && teacher.classestaught.map(c => <Badge key={c} variant="outline">{c}</Badge>)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <TeacherActions teacher={teacher} onEdit={handleEditClick} onDelete={handleDeleteClick} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {filteredTeachers.map((teacher) => (
                <Card key={teacher.id}>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                           <div className="flex items-center gap-4">
                               <Avatar>
                                   <AvatarImage src={teacher.avatarurl ?? ''} data-ai-hint="teacher avatar" />
                                   <AvatarFallback>{teacher.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                               </Avatar>
                               <div>
                                   <CardTitle>{teacher.name}</CardTitle>
                                   <CardDescription>
                                    {teacher.email}
                                   </CardDescription>
                               </div>
                           </div>
                           <TeacherActions teacher={teacher} onEdit={handleEditClick} onDelete={handleDeleteClick} />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-0">
                        <div className="text-sm text-muted-foreground border-t pt-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Phone className="h-4 w-4"/>
                             <ProtectedText text={teacher.phone_number} />
                          </div>
                           <div className="flex items-center gap-2">
                              <Home className="h-4 w-4"/>
                              {teacher.homeroom_grade && teacher.homeroom_section ? (
                                  <span>Homeroom: <strong>{teacher.homeroom_grade}, Sec {teacher.homeroom_section}</strong></span>
                              ) : (
                                  <span>Not a homeroom teacher</span>
                              )}
                          </div>
                        </div>
                        <div>
                           <h4 className="font-semibold text-sm mb-2">Subjects Taught:</h4>
                           <div className="flex flex-wrap gap-1">
                                {Array.isArray(teacher.subjects) && teacher.subjects.length > 0 ? 
                                    teacher.subjects.map(subject => <Badge key={subject} variant="secondary">{subject}</Badge>) :
                                    <span className="text-xs text-muted-foreground">No subjects assigned.</span>
                                }
                           </div>
                        </div>
                        <div>
                           <h4 className="font-semibold text-sm mb-2">Classes:</h4>
                           <div className="flex flex-wrap gap-1">
                                {Array.isArray(teacher.classestaught) && teacher.classestaught.length > 0 ? 
                                    teacher.classestaught.map(c => <Badge key={c} variant="outline">{c}</Badge>) :
                                    <span className="text-xs text-muted-foreground">No classes assigned.</span>
                                }
                           </div>
                        </div>
                    </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
        {filteredTeachers.length === 0 && !error && (
            <div className="text-center py-16 text-muted-foreground">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold">
                  {searchTerm ? 'No Teachers Found' : 'No teachers found'}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm ? 'Try adjusting your search term.' : 'Get started by adding a new teacher.'}
                </p>
            </div>
        )}
      </CardContent>

      <NewTeacherDialog 
        open={isNewTeacherDialogOpen}
        onOpenChange={setIsNewTeacherDialogOpen}
        onTeacherAdded={handleTeacherAdded}
      />
      
      {selectedTeacher && (
        <EditTeacherDialog
            open={isEditTeacherDialogOpen}
            onOpenChange={setIsEditTeacherDialogOpen}
            teacher={selectedTeacher}
            onTeacherUpdated={handleTeacherUpdated}
        />
      )}
    </Card>
    
      <AlertDialog open={!!teacherToDelete} onOpenChange={(open) => !open && setTeacherToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the teacher account for <strong>{teacherToDelete?.name}</strong> and remove their data from the servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTeacherToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={confirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

    


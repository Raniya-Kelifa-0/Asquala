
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
import { PlusCircle, Users, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { NewStudentDialog } from '@/components/new-student-dialog';
import { Badge } from '@/components/ui/badge';
import type { User } from '@/lib/types';
import { ProtectedText } from '@/components/protected-text';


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
    };
  };
};


export default function AdminStudentsPage() {
  const [groupedStudents, setGroupedStudents] = useState<GroupedStudents>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchAndGroupStudents = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error('Authentication token not found.');

        const response = await fetch('/api/users', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
          signal,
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

        // Calculate average scores
        for (const grade in grouped) {
            for (const section in grouped[grade]) {
                const sectionData = grouped[grade][section];
                const totalScore = sectionData.students.reduce((sum, s) => sum + (s.averageScore || 0), 0);
                const avg = sectionData.students.length > 0 ? totalScore / sectionData.students.length : 0;
                sectionData.averageScore = parseFloat(avg.toFixed(2));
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
  
    fetchAndGroupStudents();
  
    return () => {
      controller.abort();
    };
  }, []);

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
            filtered[grade][section] = { students: [], averageScore: sectionData.averageScore };
          }
          filtered[grade][section].students = filteredStudents;
        }
      }
    }
    return filtered;
  }, [searchTerm, groupedStudents]);

  const handleStudentAdded = (newStudent: User) => {
    // This is a simple implementation. For a more robust solution, you might refetch or merge more carefully.
    const grade = newStudent.grade || 'Ungraded';
    const section = newStudent.section || 'Unassigned';

    setGroupedStudents(prev => {
        const newGrouped = { ...prev };
        if (!newGrouped[grade]) newGrouped[grade] = {};
        if (!newGrouped[grade][section]) newGrouped[grade][section] = { students: [], averageScore: 0 };
        
        newGrouped[grade][section].students.push(newStudent);
        // Recalculate average would be ideal here
        
        return newGrouped;
    });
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
              <Button onClick={() => setIsDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add New Student
              </Button>
            </div>
        </div>

        <NewStudentDialog
            open={isDialogOpen}
            onOpenChange={setIsDialogOpen}
            onStudentAdded={handleStudentAdded}
        />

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
                               <AccordionTrigger>
                                   <div className='flex items-center justify-between w-full pr-4'>
                                        <div className="text-left">
                                            <h4 className="font-semibold">Section: {section}</h4>
                                            <p className="text-sm text-muted-foreground">{data.students.length} students</p>
                                        </div>
                                        <div className='text-right'>
                                            <p className="text-sm text-muted-foreground">Semester Average</p>
                                            <Badge variant="secondary" className="text-base">{data.averageScore}%</Badge>
                                        </div>
                                   </div>
                                </AccordionTrigger>
                               <AccordionContent>
                                    <Table>
                                        <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Guardian Phone</TableHead>
                                            <TableHead className='text-right'>Average Score</TableHead>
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
                                            <TableCell className="text-right">{student.averageScore || 'N/A'}%</TableCell>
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

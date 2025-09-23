'use client';

import { useState, useEffect } from 'react';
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

// Define a unified User type
interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
  grade?: number; // Optional, as it may not apply to teachers
  section?: string;
}

const UserTableSkeleton = () => (
    <div className="space-y-4">
        <Skeleton className="h-8 w-1/4" />
        <div className="border rounded-lg">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                        <TableHead><Skeleton className="h-5 w-32" /></TableHead>
                        <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                        <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {[...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    </div>
);

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error('Authentication token not found.');
    
        console.log('Fetching users with token:', token.substring(0, 20) + '...');
    
        const response = await fetch(`/api/users`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          signal,
        });
    
        console.log('Response status:', response.status);
        
        if (response.status === 403) {
          // More specific error message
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
    
        const studentUsers = usersData.filter(user => user.role === 'student');
        setStudents(studentUsers);
        
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error("Fetch error details:", err);
          setError(err.message);
        }
      } finally {
        setIsLoading(false);
      }
    };
  
    fetchStudents();
  
    return () => {
      controller.abort(); // Cancel fetch if component unmounts
    };
  }, []);
  

  return (
    <Card>
      <CardHeader>
        <CardTitle>Students</CardTitle>
        <CardDescription>A list of all students.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <UserTableSkeleton />
        ) : error ? (
          <div className="text-center text-destructive">
            <p>Error: {error}</p>
            <p className="text-sm text-muted-foreground mt-2">Please check the console for more details.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Section</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>{student.grade || 'N/A'}</TableCell>
                  <TableCell>{student.section || 'N/A'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {students.length === 0 && !isLoading && !error && (
            <div className="text-center py-16 text-muted-foreground">
                <p>No students found.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}

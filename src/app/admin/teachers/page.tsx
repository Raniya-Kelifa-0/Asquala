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
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {[...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    </div>
);

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('Authentication token not found. Please login again.');
        }

        const response = await fetch('/api/users', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (e) {
            errorData = { error: await response.text() };
          }
          throw new Error(errorData.error || `Failed to fetch users. Status: ${response.status}`);
        }
        const data = await response.json();
        
        const usersData = Array.isArray(data) ? data : data.users;

        if (!Array.isArray(usersData)) {
            throw new Error("Unexpected data format from API. Expected an array of users.");
        }

        const teacherUsers = usersData.filter(user => user.role === 'teacher');
        setTeachers(teacherUsers);
      } catch (err: any) {
        console.error("An error occurred while fetching teachers:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeachers();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Teachers</CardTitle>
        <CardDescription>A list of all teachers.</CardDescription>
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
              </TableRow>
            </TableHeader>
            <TableBody>
              {teachers.map((teacher) => (
                <TableRow key={teacher.id}>
                  <TableCell className="font-medium">{teacher.name}</TableCell>
                  <TableCell>{teacher.email}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {teachers.length === 0 && !isLoading && !error && (
            <div className="text-center py-16 text-muted-foreground">
                <p>No teachers found.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}

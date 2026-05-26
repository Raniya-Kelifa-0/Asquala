
'use client';

import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { users as mockUsers } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

export default function StudentsPage() {
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulated load from local data
    const timer = setTimeout(() => {
        const studentUsers = mockUsers.filter(u => u.role === 'student');
        setStudents(studentUsers);
        setLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">Student Directory</h1>
        <p className="text-muted-foreground">Public overview of the Asquala student community.</p>
      </div>

      {students.length === 0 ? (
        <div className="text-center py-20 bg-muted rounded-lg">
            <p>No students found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map((student) => (
            <Card key={student.id}>
                <CardHeader className="flex flex-row items-center gap-4">
                    <Avatar className="h-12 w-12">
                        <AvatarImage src={student.avatarurl || ''} />
                        <AvatarFallback>{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div>
                        <CardTitle className="text-lg">{student.name}</CardTitle>
                        <div className="flex gap-2 mt-1">
                            <Badge variant="outline">{student.grade}</Badge>
                            <Badge variant="secondary">Sec {student.section}</Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Student ID: {student.studentid}</p>
                    <p className="text-sm text-muted-foreground mt-1">Status: Active</p>
                </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

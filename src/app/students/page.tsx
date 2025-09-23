'use client';

import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';

// Extend the User type to include student-specific properties
interface Student extends User {
  grade?: string;
  section?: string;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Authentication token not found.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('https://0d1438aef070.ngrok-free.app/users', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch students: ${response.statusText}`);
        }

        const data = await response.json();
        const studentUsers = (Array.isArray(data) ? data : data.users)
          .filter((user: User) => user.role === 'student')
          .map((user: User) => ({
            ...user,
            grade: (user as any).grade || 'Not specified',
            section: (user as any).section || 'Not specified'
          }));

        setStudents(studentUsers);
      } catch (error: any) {
        setError(error.message);
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  if (loading) {
    return <div className="container mx-auto py-10">Loading students...</div>;
  }

  if (error) {
    return <div className="container mx-auto py-10">Error: {error}</div>;
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Students</h1>
      {students.length === 0 ? (
        <p>No students found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map((student) => (
            <div key={student.id} className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-2">{student.name}</h2>
              <p className="text-gray-600">Grade: {student.grade}</p>
              <p className="text-gray-600">Section: {student.section}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import type { Course } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

// This tells Next.js not to pre-render this page
export const dynamic = 'force-dynamic';

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.courseId as string;
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourse = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          setError("You must be logged in to view course details.");
          return;
        }

        const response = await fetch(`/api/courses/${courseId}`, {
          headers: { 
            'Authorization': `Bearer ${token}` 
          }
        });
        
        if (!response.ok) throw new Error('Failed to fetch course');
        
        const courseData = await response.json();
        setCourse(courseData);
      } catch (err: any) {
        setError(err.message || 'An error occurred while fetching the course');
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      fetchCourse();
    }
  }, [courseId]);

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 p-6">
        <Link href="/dashboard/courses">
          <Button variant="ghost" className="pl-0">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Courses
          </Button>
        </Link>
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="space-y-4 p-6">
        <Link href="/dashboard/courses">
          <Button variant="ghost" className="pl-0">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Courses
          </Button>
        </Link>
        <Alert variant="destructive">
          <AlertTitle>Course Not Found</AlertTitle>
          <AlertDescription>The requested course could not be found.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <Link href="/dashboard/courses">
        <Button variant="ghost" className="pl-0">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Courses
        </Button>
      </Link>

      <div className="space-y-4">
        <h1 className="text-3xl font-bold font-headline">{course.title}</h1>
        <p className="text-muted-foreground">{course.description}</p>
        
        <div className="flex gap-4 text-sm">
          <span className="bg-secondary px-3 py-1 rounded-full">Grade {course.grade}</span>
          <span className="bg-secondary px-3 py-1 rounded-full">{course.category}</span>
        </div>
      </div>
    </div>
  );
}
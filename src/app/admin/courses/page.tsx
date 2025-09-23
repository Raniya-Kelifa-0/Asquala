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
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";


// Define the type for a course based on the API
interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  grade: number | string;
  teacher?: string;
  stream: 'Natural' | 'Social' | 'Common';
}

const CourseTableSkeleton = () => (
    <div className="space-y-4 mt-6">
        <div className="border rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-10 w-32" />
            </div>
            <div className="space-y-2 mb-6">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
            </div>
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
                        {[...Array(3)].map((_, i) => (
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
        </div>
    </div>
);


const CourseTable = ({ courses }: { courses: Course[] }) => (
  <>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Teacher</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {courses.map((course) => (
          <TableRow key={course.id}>
            <TableCell className="font-medium">{course.title}</TableCell>
            <TableCell>{course.description}</TableCell>
            <TableCell>
              <Badge variant="outline">{course.category}</Badge>
            </TableCell>
            <TableCell>{course.teacher || 'Not Assigned'}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    {courses.length === 0 && (
      <div className="text-center py-16 text-muted-foreground">
        <p>No courses found for this stream.</p>
      </div>
    )}
  </>
);

export default function AdminCoursesPage() {
  const [groupedCourses, setGroupedCourses] = useState<Record<string, Course[]>>({});
  const [activeTab, setActiveTab] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAndGroupCourses = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('Authentication token not found. Please login again.');
        }

        const response = await fetch('/api/courses', {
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
          throw new Error(errorData.error || `Failed to fetch courses. Status: ${response.status}`);
        }
        const data = await response.json();
        
        const coursesData = Array.isArray(data) ? data : data.courses;

        if (!Array.isArray(coursesData)) {
            throw new Error("Unexpected data format from API. Expected an array of courses.");
        }

        // Group courses by grade
        const grouped = coursesData.reduce((acc: Record<string, Course[]>, course: Course) => {
            const gradeKey = `Grade ${course.grade}`;
            if (!acc[gradeKey]) {
                acc[gradeKey] = [];
            }
            acc[gradeKey].push(course);
            return acc;
        }, {});

        // Sort grades numerically for consistent tab order
        const sortedGradeKeys = Object.keys(grouped).sort((a, b) => {
            const gradeA = parseInt(a.replace('Grade ', ''));
            const gradeB = parseInt(b.replace('Grade ', ''));
            return gradeA - gradeB;
        });

        const sortedGroupedCourses: Record<string, Course[]> = {};
        for (const key of sortedGradeKeys) {
            sortedGroupedCourses[key] = grouped[key];
        }

        setGroupedCourses(sortedGroupedCourses);

        if (sortedGradeKeys.length > 0) {
            setActiveTab(sortedGradeKeys[0]);
        }

      } catch (err: any) {
        console.error("An error occurred while fetching courses:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndGroupCourses();
  }, []);

  return (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">
            Courses
          </h1>
          <p className="text-muted-foreground">
            View and manage all courses in the system, organized by grade.
          </p>
        </div>
        <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Course
        </Button>
      </div>

      {isLoading && <CourseTableSkeleton />}
      {error && (
        <div className="text-center py-16 text-destructive bg-card rounded-lg">
          <p className="text-lg">Error: {error}</p>
          <p className="text-sm text-muted-foreground mt-2">Please check the browser console for more details.</p>
        </div>
      )}
      {!isLoading && !error && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            {Object.keys(groupedCourses).map((grade) => (
              <TabsTrigger key={grade} value={grade}>
                {grade}
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.entries(groupedCourses).map(([grade, coursesInGrade]) => {
            const gradeNumber = parseInt(grade.replace('Grade ', ''));

            if (gradeNumber === 11 || gradeNumber === 12) {
              const naturalCourses = coursesInGrade.filter(c => c.stream === 'Natural');
              const socialCourses = coursesInGrade.filter(c => c.stream === 'Social');
              const commonCourses = coursesInGrade.filter(c => c.stream === 'Common');

              return (
                <TabsContent key={grade} value={grade}>
                  <Card>
                    <CardHeader>
                      <CardTitle>Natural Science Courses for {grade}</CardTitle>
                      <CardDescription>A list of all available Natural Science courses for {grade}.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <CourseTable courses={[...naturalCourses, ...commonCourses]} />
                    </CardContent>
                  </Card>
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle>Social Science Courses for {grade}</CardTitle>
                      <CardDescription>A list of all available Social Science courses for {grade}.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <CourseTable courses={[...socialCourses, ...commonCourses]} />
                    </CardContent>
                  </Card>
                </TabsContent>
              );
            }

            return (
              <TabsContent key={grade} value={grade}>
                <Card>
                  <CardHeader>
                    <CardTitle>Courses for {grade}</CardTitle>
                    <CardDescription>A list of all available courses for {grade}.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CourseTable courses={coursesInGrade} />
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      )}
      {Object.keys(groupedCourses).length === 0 && !isLoading && !error && (
        <div className="text-center py-16 text-muted-foreground bg-card rounded-lg">
            <p>No courses found.</p>
        </div>
      )}
    </div>
  );
}

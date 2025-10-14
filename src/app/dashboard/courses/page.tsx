
"use client";

import { useState, useEffect } from 'react';
import { CourseCard } from "@/components/course-card";
import { courses as allCourses } from "@/lib/data";
import type { Course, User } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

const CoursesPageSkeleton = () => (
    <div className="space-y-8">
        <div>
            <Skeleton className="h-10 w-1/3 mb-2" />
            <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="flex gap-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-10 w-48" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-72" />
            ))}
        </div>
    </div>
);


export default function CoursesPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [studentCourses, setStudentCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError("You must be logged in to view courses.");
        setIsLoading(false);
        return;
      }
      try {
        const sessionRes = await fetch('/api/auth/session', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!sessionRes.ok) throw new Error('Failed to fetch user session.');
        
        const { user } = await sessionRes.json();
        setCurrentUser(user);

        if (user && user.grade) {
          const userGradeNumber = parseInt(String(user.grade).replace('Grade ', ''));
          const filtered = allCourses.filter(course => {
            const courseGradeNumber = parseInt(String(course.grade));
            return courseGradeNumber === userGradeNumber;
          });
          setStudentCourses(filtered);
        } else {
          // Fallback to all courses if grade is not specified, though this shouldn't happen for a student.
          setStudentCourses(allCourses);
        }

      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const categories = ["All", ...Array.from(new Set(studentCourses.map(c => c.category)))];

  const filteredCourses = studentCourses.filter(course => {
    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || course.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  
  if (isLoading) {
    return <CoursesPageSkeleton />;
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Explore Courses for {currentUser?.grade}</h1>
        <p className="text-muted-foreground">
          Here is the course catalog available for your grade level.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <Input 
          placeholder="Search for courses..." 
          className="max-w-sm" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <section>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
        {filteredCourses.length === 0 && (
          <div className="text-center py-16 bg-card rounded-lg">
            <h3 className="text-xl font-semibold">No Courses Found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
          </div>
        )}
      </section>
    </div>
  );
}

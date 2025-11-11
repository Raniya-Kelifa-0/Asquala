
'use client';

import { useState, useEffect } from 'react';
import { CourseCard } from "@/components/course-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Course, User, UserProgress } from "@/lib/types";
import { courses as allCourses, userProgress as mockUserProgress } from "@/lib/data"; // Using mock data
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { getSessionUser } from '@/lib/auth';

const CoursesPageSkeleton = () => (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 w-full md:w-64" />
            <Skeleton className="h-10 w-full md:w-48" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-4 rounded-lg border p-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            ))}
        </div>
    </div>
);

export default function CoursesPage() {
    const [userCourses, setUserCourses] = useState<Course[]>([]);
    const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterCategory, setFilterCategory] = useState("all");

    useEffect(() => {
        setIsLoading(true);
        setError(null);
        
        // Simulate fetching for a static app
        setTimeout(() => {
            try {
                const session = getSessionUser();
                if (!session.user || session.user.role !== 'student') {
                    throw new Error("Could not find a logged-in student.");
                }
                const loggedInUser = session.user;

                // Filter courses based on the logged-in student's grade
                const studentGradeCourses = allCourses.filter(course => 
                    `Grade ${course.grade}` === loggedInUser.grade || (course.stream === 'Common' && `Grade ${course.grade}` === loggedInUser.grade)
                );
                
                setUserCourses(studentGradeCourses);
                setUserProgress(mockUserProgress);

            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        }, 500); // Simulate network delay
    }, []);

    const filteredCourses = userCourses.filter(course => {
        const matchesCategory = filterCategory === 'all' || course.category === filterCategory;
        const matchesSearch = searchTerm === '' || course.title.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const categories = ['all', ...Array.from(new Set(userCourses.map(c => c.category)))];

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
            <div id="courses-header">
                <h1 className="text-3xl font-bold font-headline">My Courses</h1>
                <p className="text-muted-foreground">
                    Here are all the courses you are enrolled in.
                </p>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search courses..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger className="w-full md:w-48">
                        <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map(category => (
                            <SelectItem key={category} value={category} className="capitalize">
                                {category === 'all' ? 'All Categories' : category}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {filteredCourses.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredCourses.map(course => {
                        return (
                           <CourseCard key={course.id} course={course} role="student" />
                        )
                    })}
                </div>
            ) : (
                <div className="text-center py-16 text-muted-foreground bg-card rounded-lg">
                    <p>No courses match your search criteria.</p>
                </div>
            )}
        </div>
    );
}

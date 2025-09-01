
"use client";

import { useState } from "react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { courses, users, gradebookData as initialGradebookData } from "@/lib/data";
import type { GradebookEntry } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

const teacherCourses = courses.slice(0, 4); 
const studentUsers = users.filter(u => u.role === 'Student');

export default function GradebookPage() {
  const [selectedCourse, setSelectedCourse] = useState(teacherCourses[0].id);
  const [gradebookData, setGradebookData] = useState<GradebookEntry[]>(initialGradebookData);
  const { toast } = useToast();

  const handleGradeChange = (studentId: string, newGrade: string) => {
    const gradeValue = newGrade === '' ? null : Number(newGrade);
    setGradebookData(prevData =>
      prevData.map(entry =>
        entry.studentId === studentId && entry.courseId === selectedCourse
          ? { ...entry, grade: gradeValue }
          : entry
      )
    );
  };
  
  const handleSaveChanges = () => {
    // In a real app, you would send this data to your backend.
    console.log("Saving changes:", gradebookData);
    toast({
        title: "Grades Saved!",
        description: "The student grades have been successfully updated.",
    });
  };

  const currentCourseStudents = gradebookData.filter(
    (entry) => entry.courseId === selectedCourse
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Gradebook</h1>
          <p className="text-muted-foreground">
            Manage grades for your students.
          </p>
        </div>
        <div className="flex items-center gap-4">
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                    {teacherCourses.map(course => (
                        <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Button onClick={handleSaveChanges}>Save Changes</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>{courses.find(c => c.id === selectedCourse)?.title}</CardTitle>
            <CardDescription>Enter and update student grades for this course.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead className="w-[150px]">Current Score</TableHead>
                <TableHead className="w-[150px]">Update Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentCourseStudents.map((entry) => {
                const student = users.find(u => u.id === entry.studentId);
                if (!student) return null;

                return (
                    <TableRow key={student.id}>
                        <TableCell>
                        <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                                <AvatarImage src={student.avatarUrl} alt={student.name} data-ai-hint="user avatar" />
                                <AvatarFallback>{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-medium">{student.name}</p>
                                <p className="text-sm text-muted-foreground">{student.email}</p>
                            </div>
                        </div>
                        </TableCell>
                        <TableCell className="font-medium text-center">{entry.grade !== null ? entry.grade : 'N/A'}</TableCell>
                        <TableCell>
                            <Input 
                                type="number" 
                                placeholder="e.g., 85"
                                value={entry.grade ?? ''}
                                onChange={(e) => handleGradeChange(student.id, e.target.value)}
                                className="max-w-[100px]"
                                max="100"
                                min="0"
                            />
                        </TableCell>
                    </TableRow>
                );
              })}
            </TableBody>
          </Table>
           {currentCourseStudents.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                    <p>No students enrolled in this course yet.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}


"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { User, Course } from "@/lib/types";
import type { GenerateQuizOutput } from "@/app/teacher/quizzes/generate/schema";
import { Loader2 } from "lucide-react";
import { users as allUsersData, courses as allCoursesData } from "@/lib/data";

interface AssignQuizDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quiz: GenerateQuizOutput;
}

export function AssignQuizDialog({
  open,
  onOpenChange,
  quiz,
}: AssignQuizDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([]);
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");

  useEffect(() => {
    async function fetchData() {
      if (open) {
        setIsLoading(true);
        // Simulate fetching data for static compatibility
        const currentTeacher = allUsersData.find(u => u.username === 'a.tsegaye'); // Mock logged-in teacher

        if (!currentTeacher) {
          toast({ title: "Authentication Error", description: "Could not identify teacher.", variant: "destructive" });
          setIsLoading(false);
          return;
        }

        const teacherClassesTaught = Array.isArray(currentTeacher.classestaught) ? currentTeacher.classestaught : [];
        const teacherSubjects = Array.isArray(currentTeacher.subjects) ? currentTeacher.subjects : [];

        const assignedCourses = allCoursesData.filter(course => {
            const courseGradeString = `Grade ${course.grade}`;
            const teachesGrade = teacherClassesTaught.some(taughtClass => taughtClass.startsWith(courseGradeString));
            const teachesSubject = teacherSubjects.includes(course.title);
            return teachesGrade && teachesSubject;
        });
        
        setTeacherCourses(assignedCourses);
        setIsLoading(false);
      }
    }
    fetchData();
  }, [open, toast]);

  const gradeOptions = useMemo(() => {
    const grades = [...new Set(teacherCourses.map(c => `Grade ${c.grade}`))];
    return grades.sort((a, b) => parseInt(a.replace('Grade ', '')) - parseInt(b.replace('Grade ', '')));
  }, [teacherCourses]);
  
  const courseOptions = useMemo(() => {
    if (!selectedGrade) return [];
    const gradeNumber = selectedGrade.replace('Grade ', '');
    const coursesInGrade = teacherCourses.filter(c => String(c.grade) === gradeNumber);
    // Return unique courses by title
    const uniqueTitles = new Set(coursesInGrade.map(c => c.title));
    return Array.from(uniqueTitles).map(title => coursesInGrade.find(c => c.title === title)!);
  }, [selectedGrade, teacherCourses]);

  // Reset course selection when grade changes
  useEffect(() => {
    setSelectedCourseId("");
  }, [selectedGrade]);

  const handleAssignQuiz = async () => {
    if (!selectedCourseId) {
        toast({ title: "Please select a course", variant: "destructive" });
        return;
    }
    setIsAssigning(true);
    // This is a mock implementation for a static site
    console.log("Assigning quiz:", quiz.title, "to course:", selectedCourseId);
    
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
    
    toast({
        title: "Quiz Assigned!",
        description: `"${quiz.title}" has been assigned to the selected class.`,
    });
    
    setIsAssigning(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Quiz: {quiz.title}</DialogTitle>
          <DialogDescription>
            Select the grade and course to assign this quiz to.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="flex justify-center items-center h-24">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="grade" className="text-right">
                Grade
              </Label>
              <Select onValueChange={setSelectedGrade} value={selectedGrade}>
                <SelectTrigger id="grade" className="col-span-3">
                  <SelectValue placeholder="Select Grade" />
                </SelectTrigger>
                <SelectContent>
                  {gradeOptions.map(grade => (
                      <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="course" className="text-right">
                Course
              </Label>
              <Select onValueChange={setSelectedCourseId} value={selectedCourseId} disabled={!selectedGrade || courseOptions.length === 0}>
                <SelectTrigger id="course" className="col-span-3">
                  <SelectValue placeholder="Select Course" />
                </SelectTrigger>
                <SelectContent>
                  {courseOptions.map(course => (
                      <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleAssignQuiz} disabled={isAssigning || isLoading || !selectedCourseId}>
            {isAssigning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Assignment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

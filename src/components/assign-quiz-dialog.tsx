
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
        const token = localStorage.getItem("authToken");
        if (!token) {
            toast({ title: "Authentication Error", variant: "destructive" });
            setIsLoading(false);
            return;
        }

        try {
            const coursesRes = await fetch("/api/courses", { headers: { Authorization: `Bearer ${token}` } });
            if (!coursesRes.ok) throw new Error("Failed to load courses");
            const allCourses = await coursesRes.json();

            // This is a simplification. In a real app, we'd filter by the current teacher.
            setTeacherCourses(Array.isArray(allCourses) ? allCourses : []);

        } catch (error) {
            toast({ title: "Error", description: "Could not fetch necessary data.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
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
    return teacherCourses.filter(c => String(c.grade) === gradeNumber);
  }, [selectedGrade, teacherCourses]);

  const handleAssignQuiz = async () => {
    if (!selectedCourseId) {
        toast({ title: "Please select a course", variant: "destructive" });
        return;
    }
    setIsAssigning(true);
    // Here you would typically make an API call to save the quiz to your database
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
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="grade" className="text-right">
              Grade
            </Label>
            <Select onValueChange={setSelectedGrade}>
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
            <Select onValueChange={setSelectedCourseId} disabled={!selectedGrade}>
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
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleAssignQuiz} disabled={isAssigning || !selectedCourseId}>
            {isAssigning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Assignment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

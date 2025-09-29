

"use client";

import { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { User, Course } from "@/lib/types";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from './ui/separator';

interface Assessment {
    id: string;
    name: string;
    maxScore: number;
    studentScore?: number;
}

interface ManageGradesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: User;
  course: Course;
  quarter: string;
  onGradesSaved: (studentId: string, finalGrade: number) => void;
}

export function ManageGradesDialog({
  open,
  onOpenChange,
  student,
  course,
  quarter,
  onGradesSaved,
}: ManageGradesDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [assessments, setAssessments] = useState<Assessment[]>([
      // Mock initial assessments for the course
      { id: 'asm-1', name: 'Quiz 1', maxScore: 15, studentScore: 12 },
      { id: 'asm-2', name: 'Homework 1', maxScore: 10, studentScore: 10 },
      { id: 'asm-3', name: 'Midterm Exam', maxScore: 40, studentScore: 35 },
  ]);

  const totalScore = useMemo(() => {
    return assessments.reduce((sum, asm) => sum + (asm.studentScore || 0), 0);
  }, [assessments]);

  const totalMaxScore = useMemo(() => {
    return assessments.reduce((sum, asm) => sum + asm.maxScore, 0);
  }, [assessments]);

  const finalPercentage = useMemo(() => {
    if (totalMaxScore === 0) return 0;
    return Math.round((totalScore / totalMaxScore) * 100);
  }, [totalScore, totalMaxScore]);

  const handleAssessmentChange = (index: number, field: keyof Assessment, value: any) => {
    const newAssessments = [...assessments];
    const numValue = Number(value);

    if (field === 'studentScore' && (numValue < 0 || numValue > newAssessments[index].maxScore)) {
        toast({
            title: "Invalid Score",
            description: `Score cannot be greater than the max score of ${newAssessments[index].maxScore}.`,
            variant: "destructive"
        });
        return;
    }
    
    newAssessments[index] = { ...newAssessments[index], [field]: field.includes('Score') ? numValue : value };
    setAssessments(newAssessments);
  };

  const addAssessment = () => {
    setAssessments([...assessments, { id: `asm-${Date.now()}`, name: '', maxScore: 10 }]);
  };

  const removeAssessment = (index: number) => {
    setAssessments(assessments.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setIsLoading(true);
    // In a real app, you'd send the finalPercentage to your backend to save in the 'grades' table.
    // The payload would look something like this:
    const payload = {
        userid: student.id,
        courseid: course.id,
        grade: finalPercentage,
        quarter: quarter,
    };
    console.log("Saving to database:", payload);

    // Simulating API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
        title: "Success",
        description: `Grades for ${student.name} have been saved.`,
    });

    onGradesSaved(student.id, finalPercentage);
    setIsLoading(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Manage Grades for {student.name}</DialogTitle>
          <DialogDescription>
            Course: <strong>{course.title}</strong> | Quarter: <strong>{quarter}</strong>
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Assessments</h3>
            <Button size="sm" variant="outline" onClick={addAssessment}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Assessment
            </Button>
          </div>
          <div className="max-h-[400px] overflow-y-auto pr-2">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Assessment Name</TableHead>
                        <TableHead className="w-[120px]">Max Score</TableHead>
                        <TableHead className="w-[120px]">Student Score</TableHead>
                        <TableHead className="w-[50px] text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {assessments.map((asm, index) => (
                        <TableRow key={asm.id}>
                            <TableCell>
                                <Input 
                                    value={asm.name}
                                    onChange={(e) => handleAssessmentChange(index, 'name', e.target.value)}
                                    placeholder="e.g., Final Exam"
                                />
                            </TableCell>
                            <TableCell>
                                 <Input 
                                    type="number"
                                    value={asm.maxScore}
                                    onChange={(e) => handleAssessmentChange(index, 'maxScore', e.target.value)}
                                />
                            </TableCell>
                            <TableCell>
                                 <Input 
                                    type="number"
                                    value={asm.studentScore ?? ''}
                                    onChange={(e) => handleAssessmentChange(index, 'studentScore', e.target.value)}
                                />
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => removeAssessment(index)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                 <TableFooter>
                    <TableRow>
                        <TableCell colSpan={2} className="font-bold text-right">Total / Final</TableCell>
                        <TableCell colSpan={2} className="font-bold text-left">{totalScore} / {totalMaxScore} ({finalPercentage}%)</TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
           </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Grades
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

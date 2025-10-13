
"use client";

import { useState, useMemo, useEffect } from 'react';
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
import { useToast } from "@/hooks/use-toast";
import type { User, Course, Assessment, StudentAssessment } from "@/lib/types";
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
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertTriangle } from 'lucide-react';
import { assessments as mockAssessments, studentAssessments as mockStudentAssessments } from '@/lib/data';


interface CombinedAssessment extends Assessment {
    student_score: number | null;
    student_assessment_id?: string;
}

interface ManageGradesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: User;
  course: Course;
  quarter: string;
  onGradesSaved: () => void;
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
  const [assessments, setAssessments] = useState<CombinedAssessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAssessmentsAndScores = async () => {
    if (!open) return;
    setIsLoading(true);
    setError(null);
    try {
        // Simulate fetching data
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const courseAssessments: Assessment[] = mockAssessments.filter(
            asm => asm.courseid === course.id && asm.quarter === quarter
        );
        
        const studentScores: StudentAssessment[] = mockStudentAssessments.filter(
            sa => sa.userid === student.id && courseAssessments.some(ca => ca.assessment_id === sa.assessment_id)
        );

        const combined = courseAssessments.map(asm => {
            const score = studentScores.find(s => s.assessment_id === asm.assessment_id);
            return {
                ...asm,
                student_score: score?.student_score ?? null,
                student_assessment_id: score?.student_assessment_id,
            };
        });

        setAssessments(combined);
    } catch (err: any) {
        setError("Failed to load mock data.");
    } finally {
        setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessmentsAndScores();
  }, [open, student, course, quarter]);

  const totalScore = useMemo(() => {
    return assessments.reduce((sum, asm) => sum + (asm.student_score || 0), 0);
  }, [assessments]);

  const totalMaxScore = useMemo(() => {
    return assessments.reduce((sum, asm) => sum + asm.max_score, 0);
  }, [assessments]);

  const handleAssessmentChange = (index: number, field: keyof CombinedAssessment, value: any) => {
    const newAssessments = [...assessments];
    const numValue = Number(value);

    if (field === 'student_score' && (numValue < 0 || numValue > newAssessments[index].max_score)) {
        toast({
            title: "Invalid Score",
            description: `Score cannot be greater than the max score of ${newAssessments[index].max_score}.`,
            variant: "destructive"
        });
        return;
    }
    
    (newAssessments[index] as any)[field] = field.includes('score') ? (value === '' ? null : numValue) : value;
    setAssessments(newAssessments);
  };

  const addAssessmentRow = () => {
    setAssessments([...assessments, { 
        assessment_id: `new-${Date.now()}`,
        assessment_name: '', 
        max_score: 10,
        courseid: course.id,
        quarter: quarter,
        student_score: null,
    }]);
  };

  const removeAssessment = (index: number) => {
    const assessmentToRemove = assessments[index];
    // This will only remove from local state for the mock implementation
    setAssessments(assessments.filter((_, i) => i !== index));
     toast({ title: 'Assessment Removed', description: `"${assessmentToRemove.assessment_name}" was removed from this view.` });
  };

const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    try {
        // Simulate saving to mock data
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        console.log("Saving the following assessment data (mock):", assessments);

        toast({
            title: "Success",
            description: `Grades for ${student.name} have been saved (mock).`,
        });

        onGradesSaved();
        onOpenChange(false);

    } catch (err: any) {
        setError(err.message);
        toast({ title: "Error Saving Grades", description: err.message, variant: "destructive" });
    } finally {
        setIsSaving(false);
    }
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
            <Button size="sm" variant="outline" onClick={addAssessmentRow}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Assessment
            </Button>
          </div>
          {isLoading ? <Skeleton className="h-48 w-full" /> : 
           error ? <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> :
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
                        <TableRow key={asm.assessment_id}>
                            <TableCell>
                                <Input 
                                    value={asm.assessment_name || ''}
                                    onChange={(e) => handleAssessmentChange(index, 'assessment_name', e.target.value)}
                                    placeholder="e.g., Final Exam"
                                />
                            </TableCell>
                            <TableCell>
                                 <Input 
                                    type="number"
                                    value={asm.max_score ?? ''}
                                    onChange={(e) => handleAssessmentChange(index, 'max_score', e.target.value)}
                                />
                            </TableCell>
                            <TableCell>
                                 <Input 
                                    type="number"
                                    value={asm.student_score ?? ''}
                                    onChange={(e) => handleAssessmentChange(index, 'student_score', e.target.value)}
                                    placeholder="-"
                                />
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => removeAssessment(index)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                     {assessments.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                                No assessments created for this quarter yet.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                 <TableFooter>
                    <TableRow>
                        <TableCell colSpan={1} className="font-bold text-right">Total</TableCell>
                        <TableCell className="font-bold">{totalMaxScore}</TableCell>
                        <TableCell className="font-bold">{totalScore}</TableCell>
                        <TableCell></TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
           </div>}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving || isLoading}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Grades
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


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
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertTriangle } from 'lucide-react';


interface Assessment {
    assessment_id: string;
    assessment_name: string;
    max_score: number;
    courseid: string;
    quarter: string;
}

interface StudentScore {
    student_assessment_id?: string;
    userid: string;
    assessment_id: string;
    student_score: number | null;
}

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
        const token = localStorage.getItem('authToken');
        if (!token) throw new Error("Authentication required.");

        const [assessmentsRes, scoresRes] = await Promise.all([
            fetch(`/api/assessments?courseId=${course.id}&quarter=${quarter}`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`/api/student-assessments?userId=${student.id}&courseId=${course.id}&quarter=${quarter}`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (!assessmentsRes.ok) throw new Error("Failed to fetch assessments.");
        if (!scoresRes.ok) throw new Error("Failed to fetch student scores.");

        const courseAssessments: Assessment[] = await assessmentsRes.json();
        const studentScores: (StudentScore & Assessment)[] = await scoresRes.json();
        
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
        setError(err.message);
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
    
    newAssessments[index] = { ...newAssessments[index], [field]: field.includes('score') ? (value === '' ? null : numValue) : value };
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

  const removeAssessment = async (index: number) => {
    const assessmentToRemove = assessments[index];
    if (assessmentToRemove.assessment_id.startsWith('new-')) {
        setAssessments(assessments.filter((_, i) => i !== index));
        return;
    }

    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`/api/assessments/${assessmentToRemove.assessment_id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error("Failed to delete assessment.");
        
        toast({ title: 'Assessment Deleted', description: `"${assessmentToRemove.assessment_name}" was removed.` });
        fetchAssessmentsAndScores();
    } catch (err: any) {
        toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    const token = localStorage.getItem('authToken');

    for (const asm of assessments) {
      try {
        let assessmentId = asm.assessment_id;
        // 1. Create new assessments if needed
        if (asm.assessment_id.startsWith('new-')) {
          const createAsmRes = await fetch('/api/assessments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({
              courseid: asm.courseid,
              assessment_name: asm.assessment_name,
              max_score: asm.max_score,
              quarter: asm.quarter,
            }),
          });
          if (!createAsmRes.ok) throw new Error(`Failed to create assessment "${asm.assessment_name}"`);
          const newAsm = await createAsmRes.json();
          assessmentId = newAsm.assessment_id;
        }

        // 2. Create or Update student scores
        if (asm.student_score !== null) {
          const scorePayload = {
            userid: student.id,
            assessment_id: assessmentId,
            student_score: asm.student_score,
          };
          
          if (asm.student_assessment_id) { // Update existing score
            await fetch(`/api/student-assessments/${asm.student_assessment_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ student_score: asm.student_score }),
            });
          } else { // Create new score
             await fetch('/api/student-assessments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(scorePayload),
            });
          }
        }
      } catch (err: any) {
        toast({ title: "Error Saving Grades", description: err.message, variant: "destructive" });
        setIsSaving(false);
        return;
      }
    }
    
    toast({
        title: "Success",
        description: `Grades for ${student.name} have been saved.`,
    });

    onGradesSaved();
    setIsSaving(false);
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
                                    value={asm.assessment_name}
                                    onChange={(e) => handleAssessmentChange(index, 'assessment_name', e.target.value)}
                                    placeholder="e.g., Final Exam"
                                />
                            </TableCell>
                            <TableCell>
                                 <Input 
                                    type="number"
                                    value={asm.max_score}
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
                </TableBody>
                 <TableFooter>
                    <TableRow>
                        <TableCell colSpan={2} className="font-bold text-right">Total</TableCell>
                        <TableCell colSpan={2} className="font-bold text-left">{totalScore} / {totalMaxScore}</TableCell>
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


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

        if (!assessmentsRes.ok) {
            const errorData = await assessmentsRes.json().catch(() => ({ error: "Failed to fetch assessments." }));
            throw new Error(errorData.error);
        }
        if (!scoresRes.ok) {
            const errorData = await scoresRes.json().catch(() => ({ error: "Failed to fetch student scores." }));
            throw new Error(errorData.error);
        }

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
    if (String(assessmentToRemove.assessment_id).startsWith('new-')) {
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
    setError(null);
    const token = localStorage.getItem('authToken');
    if (!token) {
        toast({ title: "Authentication Error", description: "Not logged in.", variant: "destructive" });
        setIsSaving(false);
        return;
    }

    try {
        for (const asm of assessments) {
            let assessmentId = asm.assessment_id;
            
            // Step 1: Handle new or changed assessments first
            if (String(asm.assessment_id).startsWith('new-')) {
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
                if (!createAsmRes.ok) throw new Error(`Failed to create assessment: ${asm.assessment_name}`);
                const newAsm = await createAsmRes.json();
                assessmentId = newAsm.assessment_id;
            }

            // Step 2: Handle student scores (Create, Update, or Delete)
            const scorePayload = { student_score: asm.student_score };

            if (asm.student_assessment_id) { // If a score record already exists
                if (asm.student_score !== null && asm.student_score !== undefined) { // Update it
                    const updateRes = await fetch(`/api/student-assessments/${asm.student_assessment_id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify(scorePayload),
                    });
                     if (!updateRes.ok) throw new Error(`Failed to update score for ${asm.assessment_name}`);
                } else { // Delete it because score is now null or undefined
                    const deleteRes = await fetch(`/api/student-assessments/${asm.student_assessment_id}`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Bearer ${token}` },
                    });
                     if (!deleteRes.ok) throw new Error(`Failed to delete score for ${asm.assessment_name}`);
                }
            } else if (asm.student_score !== null && asm.student_score !== undefined) { // If no score record exists and a score has been entered, create it
                const createScorePayload = {
                    userid: student.id,
                    assessment_id: assessmentId,
                    student_score: asm.student_score,
                    courseid: asm.courseid,
                    quarter: asm.quarter,
                };
                const createRes = await fetch('/api/student-assessments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(createScorePayload),
                });
                 if (!createRes.ok) throw new Error(`Failed to create score for ${asm.assessment_name}`);
            }
        }
        
        toast({
            title: "Success",
            description: `Grades for ${student.name} have been saved.`,
        });

        onGradesSaved();
        onOpenChange(false);

    } catch (err: any) {
        console.error("Error saving grades:", err);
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

    
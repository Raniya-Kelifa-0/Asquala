
"use client";

import { useState, useEffect } from 'react';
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
import type { User } from "@/lib/types";
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface EditHomeroomTeacherDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    sectionData: {
        grade: string;
        section: string;
        students: User[];
    };
    teachers: User[];
    onTeacherUpdated: () => void;
}

export function EditHomeroomTeacherDialog({ open, onOpenChange, sectionData, teachers, onTeacherUpdated }: EditHomeroomTeacherDialogProps) {
  const [selectedTeacherName, setSelectedTeacherName] = useState<string | undefined>(
    sectionData.students.find(s => s.homeroomTeacher)?.homeroomTeacher
  );
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // This effect ensures that if the dialog is reopened for a different section,
    // the selected teacher is correctly updated.
    if (sectionData) {
      setSelectedTeacherName(sectionData.students.find(s => s.homeroomTeacher)?.homeroomTeacher);
    }
  }, [sectionData]);


  const handleUpdate = async () => {
    if (!selectedTeacherName) {
        toast({ title: "No teacher selected", description: "Please select a teacher.", variant: "destructive" });
        return;
    }
    
    setIsLoading(true);
    const token = localStorage.getItem('authToken');
    if (!token) {
        toast({ title: "Authentication Error", description: "Please log in again.", variant: "destructive"});
        setIsLoading(false);
        return;
    }

    const updatePromises = sectionData.students.map(student => {
        // We only update the homeroom teacher field
        const { guardianPhoneNumber, ...restOfStudent } = student;
        const updatedStudentPayload = {
            ...restOfStudent,
            homeroomTeacher: selectedTeacherName,
            guardian_phone_number: student.guardian_phone_number,
        };

        return fetch(`/api/users/${student.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(updatedStudentPayload),
        });
    });

    try {
        const responses = await Promise.all(updatePromises);
        const failedUpdates = responses.filter(res => !res.ok);

        if (failedUpdates.length > 0) {
            const errorResponses = await Promise.all(failedUpdates.map(res => res.json().catch(() => ({error: 'Unknown error'}))));
            const errorMessages = errorResponses.map(e => e.error).join(', ');
            throw new Error(`${failedUpdates.length} updates failed. Errors: ${errorMessages}`);
        }

        toast({
            title: "Homeroom Teacher Updated",
            description: `Successfully updated the teacher for ${sectionData.grade}, Section ${sectionData.section}.`,
        });

        onTeacherUpdated();
        onOpenChange(false);

    } catch (error: any) {
        toast({
            title: "Update Failed",
            description: error.message,
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Homeroom Teacher</DialogTitle>
          <DialogDescription>
            Assign a new homeroom teacher for {sectionData.grade}, Section {sectionData.section}. This will apply to all {sectionData.students.length} students in this section.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="teacher-select" className="text-right">
              Teacher
            </Label>
            <Select value={selectedTeacherName} onValueChange={setSelectedTeacherName} required>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a teacher" />
              </SelectTrigger>
              <SelectContent>
                {teachers.map(teacher => (
                  <SelectItem key={teacher.id} value={teacher.name}>{teacher.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleUpdate} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Updating...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

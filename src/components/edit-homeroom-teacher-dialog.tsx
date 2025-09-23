
"use client";

import { useState } from 'react';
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
  const [selectedTeacher, setSelectedTeacher] = useState<string | undefined>(
    sectionData.students[0]?.homeroomTeacher
  );
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleUpdate = async () => {
    if (!selectedTeacher) {
        toast({ title: "No teacher selected", description: "Please select a teacher.", variant: "destructive" });
        return;
    }
    
    setIsLoading(true);
    const token = localStorage.getItem('authToken');
    const updatePromises = sectionData.students.map(student => {
        const updatedStudentPayload = {
            ...student,
            homeroomTeacher: selectedTeacher,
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
            throw new Error(`${failedUpdates.length} out of ${sectionData.students.length} updates failed.`);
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
            <Select value={selectedTeacher} onValueChange={setSelectedTeacher} required>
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

    
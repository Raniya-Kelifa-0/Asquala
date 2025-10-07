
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
import { Input } from "@/components/ui/input";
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

interface NewStudentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onStudentAdded: (student: any) => void;
}

export function NewStudentDialog({ open, onOpenChange, onStudentAdded }: NewStudentDialogProps) {
  const [teachers, setTeachers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchTeachers = async () => {
      const token = localStorage.getItem('authToken');
      if (!token) return;
      try {
        const response = await fetch('/api/users', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          }
        });
        const data = await response.json();
        const teacherUsers = (Array.isArray(data) ? data : data.users).filter((user: User) => user.role === 'teacher');
        setTeachers(teacherUsers);
      } catch (error) {
        console.error('Failed to fetch teachers:', error);
      }
    };
    if (open) {
      fetchTeachers();
    }
  }, [open]);

  const handleAddStudent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const grade = (form.elements.namedItem("grade-select") as HTMLInputElement).value;
    const section = (form.elements.namedItem("section") as HTMLInputElement).value;
    const homeroomTeacher = (form.elements.namedItem("homeroom-teacher-select") as HTMLInputElement).value;
    const guardianPhoneNumber = (form.elements.namedItem("guardian-phone") as HTMLInputElement).value;


    const newStudentPayload = {
      name,
      grade,
      section,
      homeroomTeacher,
      guardianPhoneNumber
    };

    const token = localStorage.getItem('authToken');

    try {
        const response = await fetch('/api/registerStudent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(newStudentPayload),
        });

        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Failed to add student');
        }

        toast({
            title: "Student Registered Successfully!",
            description: `Username: ${result.username} | Password: ${result.password}. An SMS has been sent to the guardian. Please save these credentials securely.`,
            duration: 9000,
        });

        const newStudent: any = {
            id: result.id || `temp-id-${Date.now()}`,
            name,
            grade,
            section,
            homeroomTeacher,
            guardian_phone_number: guardianPhoneNumber,
            role: "student",
            ...result
        };

        onStudentAdded(newStudent);
        form.reset();
        onOpenChange(false);
    } catch (error: any) {
        console.error('Error adding student:', error.message);
        setError(error.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
        <DialogHeader>
            <DialogTitle>Add a New Student</DialogTitle>
            <DialogDescription>
            Fill in the details below to enroll a new student. Their credentials will be sent via SMS.
            </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddStudent}>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                Full Name
                </Label>
                <Input
                id="name"
                name="name"
                placeholder="e.g., John Smith"
                className="col-span-3"
                required
                />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="guardian-phone" className="text-right">
                Guardian Phone
                </Label>
                <Input
                id="guardian-phone"
                name="guardian-phone"
                placeholder="e.g., 0912345678"
                className="col-span-3"
                required
                />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="grade" className="text-right">
                Grade
                </Label>
                <Select name="grade-select" required>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a grade" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Grade 1">Grade 1</SelectItem>
                    <SelectItem value="Grade 2">Grade 2</SelectItem>
                    <SelectItem value="Grade 3">Grade 3</SelectItem>
                    <SelectItem value="Grade 4">Grade 4</SelectItem>
                    <SelectItem value="Grade 5">Grade 5</SelectItem>
                    <SelectItem value="Grade 6">Grade 6</SelectItem>
                    <SelectItem value="Grade 7">Grade 7</SelectItem>
                    <SelectItem value="Grade 8">Grade 8</SelectItem>
                    <SelectItem value="Grade 9">Grade 9</SelectItem>
                    <SelectItem value="Grade 10">Grade 10</SelectItem>
                    <SelectItem value="Grade 11">Grade 11</SelectItem>
                    <SelectItem value="Grade 12">Grade 12</SelectItem>
                </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="section" className="text-right">
                Section
                </Label>
                <Input
                id="section"
                name="section"
                placeholder="e.g., A or 'Natural Science'"
                className="col-span-3"
                required
                />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="homeroom-teacher" className="text-right">
                Homeroom Teacher
                </Label>
                <Select name="homeroom-teacher-select" required>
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
            {error && <p className="text-sm text-destructive text-center col-span-4">{error}</p>}
            </div>
            <DialogFooter>
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? 'Enrolling...' : 'Enroll Student'}
                </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>
  )
}

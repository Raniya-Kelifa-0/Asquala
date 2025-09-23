'use client';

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
import { useState, useEffect, useMemo } from "react";
import type { User } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { Checkbox } from "./ui/checkbox";
import { courses, users } from "@/lib/data";
import { MultiSelect } from "./ui/multi-select";

interface NewTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTeacherAdded: (teacher: User) => void;
}

export function NewTeacherDialog({ open, onOpenChange, onTeacherAdded }: NewTeacherDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);

  const subjectOptions = useMemo(() => {
    const uniqueSubjects = [...new Set(courses.map(c => c.category))];
    return uniqueSubjects.map(s => ({ value: s, label: s }));
  }, []);
  
  const classOptions = useMemo(() => {
    // This could be derived from schoolStructure or another source in a real app
    const potentialClasses = users.filter(u => u.role === 'student' && u.grade && u.section).map(s => `${s.grade} ${s.section}`);
    const uniqueClasses = [...new Set(potentialClasses)];
    return uniqueClasses.map(c => ({ value: c, label: c }));
  }, []);

  const handleAddTeacher = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const phoneNumber = (form.elements.namedItem("phoneNumber") as HTMLInputElement).value;
    const homeroomTeacher = (form.elements.namedItem("homeroomTeacher") as HTMLInputElement).checked;

    const subjects = selectedSubjects;
    const classesTaught = selectedClasses;

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      const response = await fetch('/api/register-teacher', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, phoneNumber, homeroomTeacher, subjects, classesTaught }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register teacher');
      }

      toast({
        title: "Teacher Registered Successfully!",
        description: `Username: ${data.username} | Password: ${data.password}. An SMS with credentials has been sent.`,
        duration: 9000,
      });

      onTeacherAdded(data.teacher || data); // Adjust based on API response
      form.reset();
      setSelectedSubjects([]);
      setSelectedClasses([]);
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add a New Teacher</DialogTitle>
          <DialogDescription>
            Fill in the details to add a new teacher. Their credentials will be generated and sent via SMS.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddTeacher}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Full Name
              </Label>
              <Input id="name" name="name" className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phoneNumber" className="text-right">
                Phone Number
              </Label>
              <Input id="phoneNumber" name="phoneNumber" className="col-span-3" required />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input id="email" name="email" type="email" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subjects" className="text-right">
                Subjects
              </Label>
              <MultiSelect
                options={subjectOptions}
                selected={selectedSubjects}
                onChange={setSelectedSubjects}
                className="col-span-3"
                placeholder="Select subjects..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="classesTaught" className="text-right">
                Classes Taught
              </Label>
              <MultiSelect
                options={classOptions}
                selected={selectedClasses}
                onChange={setSelectedClasses}
                className="col-span-3"
                placeholder="Select classes..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="homeroomTeacher" className="text-right">
                Homeroom?
              </Label>
              <Checkbox id="homeroomTeacher" name="homeroomTeacher" />
            </div>
            {error && <p className="col-span-4 text-xs text-destructive text-center">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Adding...' : 'Add Teacher'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

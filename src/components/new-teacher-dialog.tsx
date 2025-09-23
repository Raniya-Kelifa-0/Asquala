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
import { useState } from "react";
import type { User } from "@/lib/types";

interface NewTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTeacherAdded: (teacher: User) => void;
}

export function NewTeacherDialog({ open, onOpenChange, onTeacherAdded }: NewTeacherDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddTeacher = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const grade = (form.elements.namedItem("grade") as HTMLInputElement).value;
    const section = (form.elements.namedItem("section") as HTMLInputElement).value;
    const homeroomTeacher = (form.elements.namedItem("homeroomTeacher") as HTMLInputElement).checked;
    const subjects = (form.elements.namedItem("subjects") as HTMLInputElement).value.split(",").map(s => s.trim());
    const classesTaught = (form.elements.namedItem("classesTaught") as HTMLInputElement).value.split(",").map(s => s.trim());

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }

      const response = await fetch('/api/registerTeacher', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name, grade, section, homeroomTeacher, subjects, classesTaught }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register teacher');
      }

      toast({
        title: "Teacher Registered!",
        description: `Username: ${data.username}, Password: ${data.password}`,
      });

      onTeacherAdded(data.teacher);
      form.reset();
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message);
      toast({
        title: "Error",
        description: err.message,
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
          <DialogTitle>Add a New Teacher</DialogTitle>
          <DialogDescription>
            Fill in the details below to add a new teacher to the system.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddTeacher}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Full Name
              </Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Jane Doe"
                className="col-span-3"
                required
              />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="grade" className="text-right">
                Grade
              </Label>
              <Input
                id="grade"
                name="grade"
                placeholder="e.g., 10"
                className="col-span-3"
              />
            </div>
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="section" className="text-right">
                Section
              </Label>
              <Input
                id="section"
                name="section"
                placeholder="e.g., A"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="homeroomTeacher" className="text-right">
                Homeroom Teacher
              </Label>
              <Input
                id="homeroomTeacher"
                name="homeroomTeacher"
                type="checkbox"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subjects" className="text-right">
                Subjects
              </Label>
              <Input
                id="subjects"
                name="subjects"
                placeholder="e.g., Math, Science"
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="classesTaught" className="text-right">
                Classes Taught
              </Label>
              <Input
                id="classesTaught"
                name="classesTaught"
                placeholder="e.g., 10A, 11B"
                className="col-span-3"
              />
            </div>
            {error && <p className="col-span-4 text-xs text-red-500 text-center">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Adding Teacher...' : 'Add Teacher'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

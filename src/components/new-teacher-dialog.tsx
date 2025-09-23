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
import { Loader2 } from "lucide-react";
import { Checkbox } from "./ui/checkbox";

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
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const phoneNumber = (form.elements.namedItem("phoneNumber") as HTMLInputElement).value;
    const homeroomTeacher = (form.elements.namedItem("homeroomTeacher") as HTMLInputElement).checked;
    const subjects = (form.elements.namedItem("subjects") as HTMLInputElement).value.split(",").map(s => s.trim()).filter(Boolean);
    const classesTaught = (form.elements.namedItem("classesTaught") as HTMLInputElement).value.split(",").map(s => s.trim()).filter(Boolean);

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
        description: `Username: ${data.username} | Password: ${data.password}. Please save these credentials securely.`,
        duration: 9000,
      });

      onTeacherAdded(data.teacher);
      form.reset();
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message);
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
            Fill in the details to add a new teacher. Their credentials will be generated automatically.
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
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input id="email" name="email" type="email" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phoneNumber" className="text-right">
                Phone Number
              </Label>
              <Input id="phoneNumber" name="phoneNumber" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subjects" className="text-right">
                Subjects
              </Label>
              <Input id="subjects" name="subjects" placeholder="e.g., Math, Science" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="classesTaught" className="text-right">
                Classes Taught
              </Label>
              <Input id="classesTaught" name="classesTaught" placeholder="e.g., Grade 9A, Grade 10B" className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="homeroomTeacher" className="text-right">
                Homeroom Teacher?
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

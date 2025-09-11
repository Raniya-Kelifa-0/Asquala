
"use client";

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
import type { User } from "@/lib/types";

interface NewTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTeacherAdded: (teacher: User) => void;
}

export function NewTeacherDialog({ open, onOpenChange, onTeacherAdded }: NewTeacherDialogProps) {

  const handleAddTeacher = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const subjects = (form.elements.namedItem("subjects") as HTMLInputElement).value;

    const newTeacher: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: "Teacher",
      teacherId: `T-${String(Date.now()).slice(-4)}`,
      subjects: subjects.split(",").map(s => s.trim()),
      classesTaught: [],
      avatarUrl: `https://placehold.co/100x100.png`,
    };

    onTeacherAdded(newTeacher);
    form.reset();
    onOpenChange(false);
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
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="e.g., j.doe@example.com"
                className="col-span-3"
                required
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
              <p className="col-span-4 text-xs text-muted-foreground text-center pt-2">
                An initial password will be sent to the teacher's email.
              </p>
          </div>
          <DialogFooter>
            <Button type="submit">Add Teacher</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

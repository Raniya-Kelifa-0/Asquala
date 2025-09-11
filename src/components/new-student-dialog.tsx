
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { User } from "@/lib/types";

interface NewStudentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onStudentAdded: (student: User) => void;
}

export function NewStudentDialog({ open, onOpenChange, onStudentAdded }: NewStudentDialogProps) {
  
  const handleAddStudent = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const grade = (form.elements.namedItem("grade-select") as HTMLInputElement).value;
    const section = (form.elements.namedItem("section") as HTMLInputElement).value;

    const newStudent: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      role: "Student",
      studentId: `ASQ-${String(Date.now()).slice(-4)}`,
      grade,
      section,
      averageScore: 0,
      avatarUrl: `https://placehold.co/100x100.png`,
    };

    onStudentAdded(newStudent);
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
        <DialogHeader>
            <DialogTitle>Add a New Student</DialogTitle>
            <DialogDescription>
            Fill in the details below to enroll a new student.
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
                <Label htmlFor="email" className="text-right">
                Email
                </Label>
                <Input
                id="email"
                name="email"
                type="email"
                placeholder="e.g., j.smith@example.com"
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
            </div>
            <DialogFooter>
            <Button type="submit">Enroll Student</Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>
  )
}

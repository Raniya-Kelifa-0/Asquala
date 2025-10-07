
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
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';

interface EditStudentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    student: User;
    onStudentUpdated: () => void;
}

export function EditStudentDialog({ open, onOpenChange, student, onStudentUpdated }: EditStudentDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  // Form state
  const [name, setName] = useState(student.name);
  const [email, setEmail] = useState(student.email || '');
  const [grade, setGrade] = useState(student.grade);
  const [section, setSection] = useState(student.section);
  const [guardianPhoneNumbers, setGuardianPhoneNumbers] = useState<string[]>([]);

  useEffect(() => {
    if (student) {
      setName(student.name);
      setEmail(student.email || '');
      setGrade(student.grade);
      setSection(student.section);
      // Ensure guardian_phone_number is treated as an array
      const phones = student.guardian_phone_number;
      if (Array.isArray(phones)) {
        setGuardianPhoneNumbers(phones);
      } else if (typeof phones === 'string' && phones) {
        setGuardianPhoneNumbers([phones]);
      } else {
        setGuardianPhoneNumbers(['']);
      }
    }
  }, [student]);

  const handlePhoneNumberChange = (index: number, value: string) => {
    const newNumbers = [...guardianPhoneNumbers];
    newNumbers[index] = value;
    setGuardianPhoneNumbers(newNumbers);
  };

  const addPhoneNumber = () => {
    setGuardianPhoneNumbers([...guardianPhoneNumbers, '']);
  };

  const removePhoneNumber = (index: number) => {
    if (guardianPhoneNumbers.length > 1) {
      setGuardianPhoneNumbers(guardianPhoneNumbers.filter((_, i) => i !== index));
    } else {
      // If it's the last one, just clear it instead of removing the input field
      setGuardianPhoneNumbers(['']);
    }
  };


  const handleUpdateStudent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const updatedStudentPayload = {
      ...student, // Preserve all original data
      name,
      email,
      grade,
      section,
      guardian_phone_number: guardianPhoneNumbers.filter(phone => phone.trim() !== ''), // Send only non-empty phone numbers
    };

    const token = localStorage.getItem('authToken');

    try {
        const response = await fetch(`/api/users/${student.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(updatedStudentPayload),
        });

        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Failed to update student');
        }

        toast({
            title: "Student Updated Successfully!",
            description: `The details for ${name} have been updated.`,
        });

        onStudentUpdated();
        onOpenChange(false);
    } catch (error: any) {
        console.error('Error updating student:', error.message);
        setError(error.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
        <DialogHeader>
            <DialogTitle>Edit Student Details</DialogTitle>
            <DialogDescription>
             Update the information for {student.name}.
            </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUpdateStudent}>
            <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                Full Name
                </Label>
                <Input
                id="name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="col-span-3"
                />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
                <Label className="text-right pt-2">
                Guardian Phones
                </Label>
                <div className="col-span-3 space-y-2">
                  {guardianPhoneNumbers.map((phone, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={phone}
                        onChange={(e) => handlePhoneNumberChange(index, e.target.value)}
                        placeholder="e.g., 0912345678"
                      />
                      <Button type="button" variant="ghost" size="icon" onClick={() => removePhoneNumber(index)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={addPhoneNumber}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Phone
                  </Button>
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="grade" className="text-right">
                Grade
                </Label>
                <Select name="grade-select" value={grade} onValueChange={setGrade} required>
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
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="col-span-3"
                required
                />
            </div>
            {error && <p className="text-sm text-destructive text-center col-span-4">{error}</p>}
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
            </DialogFooter>
        </form>
        </DialogContent>
    </Dialog>
  )
}

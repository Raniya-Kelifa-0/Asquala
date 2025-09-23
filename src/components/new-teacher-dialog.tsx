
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
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useMemo } from "react";
import type { User } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { Checkbox } from "./ui/checkbox";
import { MultiSelect } from "./ui/multi-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


interface NewTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTeacherAdded: (teacher: User) => void;
}

interface Course {
    id: string;
    title: string;
    description: string;
    category: string;
    grade: number | string;
    section?: string; // Assuming section might be part of course data
}

export function NewTeacherDialog({ open, onOpenChange, onTeacherAdded }: NewTeacherDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [isHomeroomTeacher, setIsHomeroomTeacher] = useState(false);
  const [homeroomGrade, setHomeroomGrade] = useState<string | undefined>();
  const [homeroomSection, setHomeroomSection] = useState<string | undefined>();
  
  useEffect(() => {
    const fetchData = async () => {
      if (open) {
        try {
          const token = localStorage.getItem('authToken');
          const [coursesRes, usersRes] = await Promise.all([
             fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` }}),
             fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` }})
          ]);
          
          if (!coursesRes.ok) throw new Error('Failed to fetch courses');
          if (!usersRes.ok) throw new Error('Failed to fetch users');

          const coursesData = await coursesRes.json();
          const usersData = await usersRes.json();

          setAllCourses(Array.isArray(coursesData) ? coursesData : coursesData.courses);
          setAllUsers(Array.isArray(usersData) ? usersData : usersData.users);

        } catch (err) {
          console.error("Failed to fetch data for teacher dialog:", err);
        }
      }
    };
    fetchData();
  }, [open]);

  const classOptions = useMemo(() => {
    const uniqueClasses = [...new Set(allCourses.map(c => `Grade ${c.grade}`))];
    return uniqueClasses.map(c => ({ value: c, label: c })).sort((a,b) => {
        const gradeA = parseInt(a.label.replace('Grade ', ''));
        const gradeB = parseInt(b.label.replace('Grade ', ''));
        return gradeA - gradeB;
    });
  }, [allCourses]);

  const subjectOptions = useMemo(() => {
    if (selectedClasses.length === 0) {
      return [];
    }
    const selectedGrades = selectedClasses.map(c => String(c).replace('Grade ', ''));
    const subjectsInSelectedClasses = allCourses
      .filter(c => selectedGrades.includes(String(c.grade)))
      .map(c => c.title);
    
    const uniqueSubjects = [...new Set(subjectsInSelectedClasses)];
    return uniqueSubjects.map(s => ({ value: s, label: s }));
  }, [selectedClasses, allCourses]);

  const homeroomSectionOptions = useMemo(() => {
    if (!homeroomGrade) return [];
    const gradeNumber = homeroomGrade.replace('Grade ', '');
    const sections = allUsers
        .filter(u => u.role === 'student' && u.grade === homeroomGrade && u.section)
        .map(u => u.section!);
    return [...new Set(sections)];
  }, [homeroomGrade, allUsers]);

  useEffect(() => {
    setSelectedSubjects(prev => prev.filter(s => subjectOptions.map(o => o.value).includes(s)));
  }, [subjectOptions]);
  
  useEffect(() => {
    if (!isHomeroomTeacher) {
      setHomeroomGrade(undefined);
      setHomeroomSection(undefined);
    }
  }, [isHomeroomTeacher]);
  
  useEffect(() => {
    setHomeroomSection(undefined);
  }, [homeroomGrade]);

  const handleAddTeacher = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const form = event.currentTarget;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const phoneNumber = (form.elements.namedItem("phoneNumber") as HTMLInputElement).value;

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
        body: JSON.stringify({ 
            name, 
            email, 
            phoneNumber, 
            subjects, 
            classesTaught,
            homeroomGrade: isHomeroomTeacher ? homeroomGrade : null,
            homeroomSection: isHomeroomTeacher ? homeroomSection : null
        }),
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

      onTeacherAdded(data.teacher || data);
      form.reset();
      setSelectedSubjects([]);
      setSelectedClasses([]);
      setIsHomeroomTeacher(false);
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
              <Label htmlFor="subjects" className="text-right">
                Subjects
              </Label>
              <MultiSelect
                options={subjectOptions}
                selected={selectedSubjects}
                onChange={setSelectedSubjects}
                className="col-span-3"
                placeholder={selectedClasses.length === 0 ? "Select classes first" : "Select subjects..."}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="homeroomTeacher" className="text-right">
                Homeroom?
              </Label>
              <Checkbox 
                id="homeroomTeacher" 
                name="homeroomTeacher" 
                checked={isHomeroomTeacher}
                onCheckedChange={(checked) => setIsHomeroomTeacher(Boolean(checked))}
              />
            </div>
            {isHomeroomTeacher && (
              <>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="homeroomGrade" className="text-right">
                    Homeroom Grade
                  </Label>
                  <Select name="homeroomGrade" onValueChange={setHomeroomGrade} required>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select homeroom grade" />
                    </SelectTrigger>
                    <SelectContent>
                        {classOptions.map(option => (
                            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="homeroomSection" className="text-right">
                    Homeroom Section
                  </Label>
                  <Select name="homeroomSection" onValueChange={setHomeroomSection} required disabled={!homeroomGrade}>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select homeroom section" />
                    </SelectTrigger>
                    <SelectContent>
                        {homeroomSectionOptions.map(section => (
                            <SelectItem key={section} value={section}>{section}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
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

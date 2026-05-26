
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
import { courses as allCoursesData, users as allUsersData } from "@/lib/data";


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
    grade?: number | string;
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
    if (open) {
      setAllCourses(allCoursesData as Course[]);
      setAllUsers(allUsersData);
    }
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
    const sections = allUsers
        .filter(u => u.role === 'student' && u.grade === homeroomGrade && u.section)
        .map(u => u.section!);
    return [...new Set(sections)].sort();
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

    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay

      const result = {
        username: `${name.split(' ')[0].toLowerCase().charAt(0)}.${name.split(' ')[1].toLowerCase()}`,
        password: 'password123',
        teacher: {
            id: `user-teacher-${Date.now()}`,
            name,
            email,
            phone_number: phoneNumber,
            subjects: selectedSubjects,
            classestaught: selectedClasses,
            homeroom_grade: isHomeroomTeacher ? homeroomGrade : null,
            homeroom_section: isHomeroomTeacher ? homeroomSection : null,
            role: 'teacher'
        }
      }

      toast({
        title: "Teacher Registered Successfully! (Mock)",
        description: `Username: ${result.username} | Password: ${result.password}. Please save these credentials.`,
        duration: 9000,
      });

      onTeacherAdded(result.teacher as User);
      form.reset();
      setSelectedSubjects([]);
      setSelectedClasses([]);
      setIsHomeroomTeacher(false);
      onOpenChange(false);
    } catch (err: any) {
      setError("A simulated error occurred.");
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
            Fill in the details to add a new teacher. Their credentials will be generated and can be shared manually.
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

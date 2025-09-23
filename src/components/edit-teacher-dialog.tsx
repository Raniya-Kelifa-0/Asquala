
"use client";

import { useState, useEffect, useMemo } from 'react';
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import type { User } from "@/lib/types";
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

interface EditTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacher: User;
  onTeacherUpdated: () => void;
}

interface Course {
    id: string;
    title: string;
    grade: number | string;
}

export function EditTeacherDialog({ open, onOpenChange, teacher, onTeacherUpdated }: EditTeacherDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  
  // Form state
  const [name, setName] = useState(teacher.name);
  const [email, setEmail] = useState(teacher.email || '');
  const [phoneNumber, setPhoneNumber] = useState(teacher.phoneNumber || '');
  const [selectedClasses, setSelectedClasses] = useState<string[]>(teacher.classestaught || []);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(teacher.subjects || []);
  const [isHomeroomTeacher, setIsHomeroomTeacher] = useState(!!teacher.homeroomGrade);
  const [homeroomGrade, setHomeroomGrade] = useState<string | undefined>(teacher.homeroomGrade);
  const [homeroomSection, setHomeroomSection] = useState<string | undefined>(teacher.homeroomSection);

  useEffect(() => {
    if (open) {
      setName(teacher.name);
      setEmail(teacher.email || '');
      setPhoneNumber(teacher.phoneNumber || '');
      setSelectedClasses(teacher.classestaught || []);
      setSelectedSubjects(teacher.subjects || []);
      setIsHomeroomTeacher(!!teacher.homeroomGrade);
      setHomeroomGrade(teacher.homeroomGrade);
      setHomeroomSection(teacher.homeroomSection);
    }
  }, [teacher, open]);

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
          console.error("Failed to fetch data for dialog:", err);
        }
      }
    };
    fetchData();
  }, [open]);

  const classOptions = useMemo(() => {
    const uniqueClasses = [...new Set(allCourses.map(c => `Grade ${c.grade}`))];
    return uniqueClasses.map(c => ({ value: c, label: c })).sort((a,b) => parseInt(a.label.replace('Grade ', '')) - parseInt(b.label.replace('Grade ', '')));
  }, [allCourses]);

  const subjectOptions = useMemo(() => {
    if (selectedClasses.length === 0) return [];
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

  // When selected classes change, filter out subjects that are no longer relevant
  useEffect(() => {
    setSelectedSubjects(prev => prev.filter(s => subjectOptions.map(o => o.value).includes(s)));
  }, [selectedClasses, subjectOptions]);
  
  // When homeroom teacher status changes, reset grade/section
  useEffect(() => {
    if (!isHomeroomTeacher) {
      setHomeroomGrade(undefined);
      setHomeroomSection(undefined);
    }
  }, [isHomeroomTeacher]);
  
  // When homeroom grade changes, reset section
  useEffect(() => {
    // Do not reset if the teacher is already assigned to a valid section in that grade
    if (homeroomGrade === teacher.homeroomGrade && homeroomSectionOptions.includes(teacher.homeroomSection || '')) {
      setHomeroomSection(teacher.homeroomSection);
    } else {
      setHomeroomSection(undefined);
    }
  }, [homeroomGrade, homeroomSectionOptions, teacher.homeroomGrade, teacher.homeroomSection]);


  const handleUpdateTeacher = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const updatedTeacherPayload = {
      name,
      email,
      phoneNumber,
      subjects: selectedSubjects,
      classestaught: selectedClasses,
      homeroomGrade: isHomeroomTeacher ? homeroomGrade : null,
      homeroomSection: isHomeroomTeacher ? homeroomSection : null,
    };

    const token = localStorage.getItem('authToken');
    try {
      const response = await fetch(`/api/users/${teacher.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updatedTeacherPayload),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to update teacher');

      toast({
        title: "Teacher Updated Successfully!",
        description: `The details for ${name} have been updated.`,
      });

      onTeacherUpdated();
      onOpenChange(false);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Teacher Details</DialogTitle>
          <DialogDescription>Update the information for {teacher.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUpdateTeacher}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Full Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phoneNumber" className="text-right">Phone</Label>
              <Input id="phoneNumber" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="classesTaught" className="text-right">Classes</Label>
              <MultiSelect options={classOptions} selected={selectedClasses} onChange={setSelectedClasses} className="col-span-3" placeholder="Select classes..." />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subjects" className="text-right">Subjects</Label>
              <MultiSelect options={subjectOptions} selected={selectedSubjects} onChange={setSelectedSubjects} className="col-span-3" placeholder={selectedClasses.length === 0 ? "Select classes first" : "Select subjects..."}/>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="homeroomTeacher" className="text-right">Homeroom?</Label>
              <Checkbox id="homeroomTeacher" checked={isHomeroomTeacher} onCheckedChange={(checked) => setIsHomeroomTeacher(Boolean(checked))} />
            </div>
            {isHomeroomTeacher && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="homeroomGrade" className="text-right">Grade</Label>
                  <Select name="homeroomGrade" value={homeroomGrade} onValueChange={setHomeroomGrade}>
                    <SelectTrigger className="col-span-3"><SelectValue placeholder="Select grade" /></SelectTrigger>
                    <SelectContent>{classOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="homeroomSection" className="text-right">Section</Label>
                  <Select name="homeroomSection" value={homeroomSection} onValueChange={setHomeroomSection} disabled={!homeroomGrade}>
                    <SelectTrigger className="col-span-3"><SelectValue placeholder="Select section" /></SelectTrigger>
                    <SelectContent>{homeroomSectionOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </>
            )}
            {error && <p className="col-span-4 text-xs text-destructive text-center">{error}</p>}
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
  );
}

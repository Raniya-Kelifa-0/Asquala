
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

const getInitialFormData = (teacher: User): Partial<User> => ({
  name: teacher.name || '',
  email: teacher.email || '',
  phoneNumber: teacher.phoneNumber || '',
  subjects: Array.isArray(teacher.subjects) ? teacher.subjects : [],
  classestaught: Array.isArray(teacher.classestaught) ? teacher.classestaught : [],
  homeroomGrade: teacher.homeroomGrade || undefined,
  homeroomSection: teacher.homeroomSection || undefined,
});


export function EditTeacherDialog({ open, onOpenChange, teacher, onTeacherUpdated }: EditTeacherDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  
  // Form state
  const [formData, setFormData] = useState<Partial<User>>({});

  useEffect(() => {
    if (open && teacher) {
      setFormData(getInitialFormData(teacher)); // Reset form data to the current teacher when dialog opens
    }
  }, [teacher, open]);

  const handleChange = (field: keyof User, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const isHomeroomTeacher = !!formData.homeroomGrade;
  
  const setIsHomeroomTeacher = (checked: boolean) => {
    if (checked) {
      // When checking the box, we don't know the grade/section yet, so we just enable the fields.
      // We can pre-fill with existing data if available, but the main thing is to show the inputs.
      handleChange('homeroomGrade', teacher.homeroomGrade || ''); 
    } else {
      // When unchecking, clear the homeroom fields.
      setFormData(prev => ({...prev, homeroomGrade: undefined, homeroomSection: undefined}));
    }
  };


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
    const selectedClasses = Array.isArray(formData.classestaught) ? formData.classestaught : [];
    if (selectedClasses.length === 0) return [];
    const selectedGrades = selectedClasses.map(c => String(c).replace('Grade ', ''));
    const subjectsInSelectedClasses = allCourses
      .filter(c => selectedGrades.includes(String(c.grade)))
      .map(c => c.title);
    const uniqueSubjects = [...new Set(subjectsInSelectedClasses)];
    return uniqueSubjects.map(s => ({ value: s, label: s }));
  }, [formData.classestaught, allCourses]);

  const homeroomSectionOptions = useMemo(() => {
    if (!formData.homeroomGrade) return [];
    const sections = allUsers
        .filter(u => u.role === 'student' && u.grade === formData.homeroomGrade && u.section)
        .map(u => u.section!);
    return [...new Set(sections)].sort();
  }, [formData.homeroomGrade, allUsers]);

  useEffect(() => {
      const currentSubjects = Array.isArray(formData.subjects) ? formData.subjects : [];
      const validSubjects = subjectOptions.map(o => o.value);
      const filteredSubjects = currentSubjects.filter(s => validSubjects.includes(s));
      if (filteredSubjects.length !== currentSubjects.length) {
        handleChange('subjects', filteredSubjects);
      }
  }, [formData.classestaught, subjectOptions]);
  
  useEffect(() => {
      if (formData.homeroomGrade && !homeroomSectionOptions.includes(formData.homeroomSection || '')) {
         handleChange('homeroomSection', undefined);
      }
  }, [formData.homeroomGrade, homeroomSectionOptions]);


  const handleUpdateTeacher = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const updatedTeacherPayload = {
      ...teacher, // Start with all original data
      ...formData, // Overwrite with changed fields
      homeroomGrade: isHomeroomTeacher ? formData.homeroomGrade : null,
      homeroomSection: isHomeroomTeacher ? formData.homeroomSection : null,
      subjects: Array.isArray(formData.subjects) ? formData.subjects : [],
      classestaught: Array.isArray(formData.classestaught) ? formData.classestaught : [],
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
        description: `The details for ${formData.name} have been updated.`,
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
              <Input id="name" value={formData.name || ''} onChange={(e) => handleChange('name', e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phoneNumber" className="text-right">Phone</Label>
              <Input id="phoneNumber" value={formData.phoneNumber || ''} onChange={(e) => handleChange('phoneNumber', e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input id="email" type="email" value={formData.email || ''} onChange={(e) => handleChange('email', e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="classesTaught" className="text-right">Classes</Label>
              <MultiSelect options={classOptions} selected={Array.isArray(formData.classestaught) ? formData.classestaught : []} onChange={(value) => handleChange('classestaught', value)} className="col-span-3" placeholder="Select classes..." />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subjects" className="text-right">Subjects</Label>
              <MultiSelect options={subjectOptions} selected={Array.isArray(formData.subjects) ? formData.subjects : []} onChange={(value) => handleChange('subjects', value)} className="col-span-3" placeholder={formData.classestaught?.length === 0 ? "Select classes first" : "Select subjects..."}/>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="homeroomTeacher" className="text-right">Homeroom?</Label>
              <Checkbox id="homeroomTeacher" checked={isHomeroomTeacher} onCheckedChange={setIsHomeroomTeacher} />
            </div>
            {isHomeroomTeacher && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="homeroomGrade" className="text-right">Grade</Label>
                  <Select name="homeroomGrade" value={formData.homeroomGrade || ''} onValueChange={(value) => handleChange('homeroomGrade', value)}>
                    <SelectTrigger className="col-span-3"><SelectValue placeholder="Select grade" /></SelectTrigger>
                    <SelectContent>{classOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="homeroomSection" className="text-right">Section</Label>
                  <Select name="homeroomSection" value={formData.homeroomSection || ''} onValueChange={(value) => handleChange('homeroomSection', value)} disabled={!formData.homeroomGrade}>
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

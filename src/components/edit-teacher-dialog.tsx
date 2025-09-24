
"use client";

import { useState, useEffect, useMemo } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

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

const getInitialFormData = (teacher: User): Partial<User> => {
  const subjects = teacher.subjects
    ? Array.isArray(teacher.subjects)
      ? teacher.subjects
      : [String(teacher.subjects)]
    : [];
  const classestaught = teacher.classestaught
    ? Array.isArray(teacher.classestaught)
      ? teacher.classestaught
      : [String(teacher.classestaught)]
    : [];

  return {
    name: teacher.name || "",
    email: teacher.email || "",
    phone_number: teacher.phone_number || "",
    subjects,
    classestaught,
    homeroom_grade: teacher.homeroom_grade || undefined,
    homeroom_section: teacher.homeroom_section || undefined,
  };
};

export function EditTeacherDialog({
  open,
  onOpenChange,
  teacher,
  onTeacherUpdated,
}: EditTeacherDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [isHomeroomTeacher, setIsHomeroomTeacher] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (open) {
        setIsDataLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          if (!token) throw new Error("Authentication token not found.");
          
          const [coursesRes, usersRes] = await Promise.all([
            fetch("/api/courses", {
              headers: { Authorization: `Bearer ${token}` },
            }),
            fetch("/api/users", {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ]);

          if (!coursesRes.ok) throw new Error("Failed to fetch courses");
          if (!usersRes.ok) throw new Error("Failed to fetch users");

          const coursesData = await coursesRes.json();
          const usersData = await usersRes.json();

          setAllCourses(
            Array.isArray(coursesData) ? coursesData : coursesData.courses
          );
          setAllUsers(Array.isArray(usersData) ? usersData : usersData.users);

          // Now that data is fetched, initialize the form state
          const initialData = getInitialFormData(teacher);
          setFormData(initialData);
          setIsHomeroomTeacher(!!initialData.homeroom_grade);

        } catch (err: any) {
          console.error("Failed to fetch data for dialog:", err);
          setError("Could not load required data. Please try again.");
        } finally {
          setIsDataLoading(false);
        }
      }
    };
    fetchData();
  }, [open, teacher]);


  const handleChange = (field: keyof User, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  
  const handleHomeroomToggle = (checked: boolean) => {
    setIsHomeroomTeacher(checked);
    if (!checked) {
      setFormData((prev) => ({
        ...prev,
        homeroom_grade: undefined,
        homeroom_section: undefined,
      }));
    }
  };


  const classOptions = useMemo(() => {
    const uniqueClasses = [...new Set(allCourses.map((c) => `Grade ${c.grade}`))];
    return uniqueClasses
      .map((c) => ({ value: c, label: c }))
      .sort(
        (a, b) =>
          parseInt(a.label.replace("Grade ", "")) -
          parseInt(b.label.replace("Grade ", ""))
      );
  }, [allCourses]);

  const subjectOptions = useMemo(() => {
    const selectedClasses = Array.isArray(formData.classestaught)
      ? formData.classestaught
      : [];
    if (selectedClasses.length === 0) return [];
    const selectedGrades = selectedClasses.map((c) =>
      String(c).replace("Grade ", "")
    );
    const subjectsInSelectedClasses = allCourses
      .filter((c) => selectedGrades.includes(String(c.grade)))
      .map((c) => c.title);
    const uniqueSubjects = [...new Set(subjectsInSelectedClasses)];
    return uniqueSubjects.map((s) => ({ value: s, label: s }));
  }, [formData.classestaught, allCourses]);

  const homeroomSectionOptions = useMemo(() => {
    if (!formData.homeroom_grade) return [];
    const sections = allUsers
      .filter(
        (u) =>
          u.role === "student" &&
          u.grade === formData.homeroom_grade &&
          u.section
      )
      .map((u) => u.section!);
    return [...new Set(sections)].sort();
  }, [formData.homeroom_grade, allUsers]);

  useEffect(() => {
    const currentSubjects = Array.isArray(formData.subjects)
      ? formData.subjects
      : [];
    const validSubjects = subjectOptions.map((o) => o.value);
    const filteredSubjects = currentSubjects.filter((s) =>
      validSubjects.includes(s)
    );
    if (filteredSubjects.length !== currentSubjects.length) {
      handleChange("subjects", filteredSubjects);
    }
  }, [formData.classestaught, subjectOptions]);

  useEffect(() => {
    if (
      formData.homeroom_grade &&
      !homeroomSectionOptions.includes(formData.homeroom_section || "")
    ) {
      handleChange("homeroom_section", undefined);
    }
  }, [formData.homeroom_grade, homeroomSectionOptions]);

  const handleUpdateTeacher = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const updatedTeacherPayload = {
      ...formData,
      role: teacher.role,
      phoneNumber: formData.phone_number,
      homeroomGrade: isHomeroomTeacher ? formData.homeroom_grade : null,
      homeroomSection: isHomeroomTeacher ? formData.homeroom_section : null,
      subjects: Array.isArray(formData.subjects) ? formData.subjects : [],
      classesTaught: Array.isArray(formData.classestaught)
        ? formData.classestaught
        : [],
    };
    
    delete (updatedTeacherPayload as any).phone_number;
    delete (updatedTeacherPayload as any).homeroom_grade;
    delete (updatedTeacherPayload as any).homeroom_section;

    const token = localStorage.getItem("authToken");
    try {
      const response = await fetch(`/api/users/${teacher.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedTeacherPayload),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to update teacher");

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

  const DialogFormSkeleton = () => (
    <div className="grid gap-4 py-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="grid grid-cols-4 items-center gap-4">
          <Skeleton className="h-5 w-16 text-right" />
          <Skeleton className="h-10 col-span-3 w-full" />
        </div>
      ))}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Teacher Details</DialogTitle>
          <DialogDescription>
            Update the information for {teacher.name}.
          </DialogDescription>
        </DialogHeader>
        {isDataLoading ? <DialogFormSkeleton /> : (
            <form onSubmit={handleUpdateTeacher}>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                    Full Name
                </Label>
                <Input
                    id="name"
                    value={formData.name || ""}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="col-span-3"
                    required
                />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phoneNumber" className="text-right">
                    Phone
                </Label>
                <Input
                    id="phoneNumber"
                    value={formData.phone_number || ""}
                    onChange={(e) => handleChange("phone_number", e.target.value)}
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
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="col-span-3"
                />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="classesTaught" className="text-right">
                    Classes
                </Label>
                <MultiSelect
                    options={classOptions}
                    selected={
                    Array.isArray(formData.classestaught)
                        ? formData.classestaught
                        : []
                    }
                    onChange={(value) => handleChange("classestaught", value)}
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
                    selected={
                    Array.isArray(formData.subjects) ? formData.subjects : []
                    }
                    onChange={(value) => handleChange("subjects", value)}
                    className="col-span-3"
                    placeholder={
                    formData.classestaught?.length === 0
                        ? "Select classes first"
                        : "Select subjects..."
                    }
                />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="homeroomTeacher" className="text-right">
                    Homeroom?
                </Label>
                <Checkbox
                    id="homeroomTeacher"
                    checked={isHomeroomTeacher}
                    onCheckedChange={(checked) =>
                    handleHomeroomToggle(Boolean(checked))
                    }
                />
                </div>
                {isHomeroomTeacher && (
                <>
                    <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="homeroomGrade" className="text-right">
                        Grade
                    </Label>
                    <Select
                        name="homeroomGrade"
                        value={formData.homeroom_grade || ""}
                        onValueChange={(value) => handleChange("homeroom_grade", value)}
                    >
                        <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                        <SelectContent>
                        {classOptions.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                            {o.label}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="homeroomSection" className="text-right">
                        Section
                    </Label>
                    <Select
                        name="homeroomSection"
                        value={formData.homeroom_section || ""}
                        onValueChange={(value) =>
                        handleChange("homeroom_section", value)
                        }
                        disabled={!formData.homeroom_grade}
                    >
                        <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select section" />
                        </SelectTrigger>
                        <SelectContent>
                        {homeroomSectionOptions.map((s) => (
                            <SelectItem key={s} value={s}>
                            {s}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    </div>
                </>
                )}
                {error && (
                <p className="col-span-4 text-xs text-destructive text-center">
                    {error}
                </p>
                )}
            </div>
            <DialogFooter>
                <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                >
                Cancel
                </Button>
                <Button type="submit" disabled={isLoading}>
                {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isLoading ? "Saving..." : "Save Changes"}
                </Button>
            </DialogFooter>
            </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

    

"use client";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, PlusCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { schoolStructure as initialSchoolStructure } from "@/lib/data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SchoolGrade, Subject } from "@/lib/types";

export default function AdminCoursesPage() {
  const [grades, setGrades] = useState<SchoolGrade[]>(initialSchoolStructure);
  const [activeTab, setActiveTab] = useState(grades[0]?.id || "");
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [selectedGradeForNewSubject, setSelectedGradeForNewSubject] = useState("");

  const handleAddGrade = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const gradeName = (form.elements.namedItem("grade-name") as HTMLInputElement).value;
    const newGrade: SchoolGrade = {
      id: `grade-${gradeName.toLowerCase().replace(/\s/g, '-')}`,
      name: gradeName,
      sections: [],
    };
    setGrades([...grades, newGrade]);
    setActiveTab(newGrade.id);
    form.reset();
  };

  const handleAddSubject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGrades(grades.map(grade => {
      if (grade.id === selectedGradeForNewSubject && grade.sections.length > 0) {
        // For simplicity, add the new subject to the first section of the selected grade
        const newSubject: Subject = {
          id: subjectCode,
          name: subjectName,
          teacher: "Not Assigned",
        };
        const updatedSections = [...grade.sections];
        updatedSections[0] = {
          ...updatedSections[0],
          subjects: [...updatedSections[0].subjects, newSubject],
        };
        return { ...grade, sections: updatedSections };
      }
      return grade;
    }));
    setSubjectName("");
    setSubjectCode("");
  };

  const handleSubjectNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setSubjectName(name);
    const code = name.slice(0, 4).toUpperCase();
    setSubjectCode(code);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">
            Classes & Subjects
          </h1>
          <p className="text-muted-foreground">
            Manage grades, sections, subjects, and teacher assignments.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Grade
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a New Grade</DialogTitle>
                <DialogDescription>
                  Create a new grade level for the school.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddGrade}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="grade-name" className="text-right">
                      Grade Name
                    </Label>
                    <Input
                      id="grade-name"
                      name="grade-name"
                      placeholder="e.g., Grade 12"
                      className="col-span-3"
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Create Grade</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Subject
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a New Subject</DialogTitle>
                <DialogDescription>
                  Add a new subject and assign it to a grade.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddSubject}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="grade" className="text-right">
                      Grade
                    </Label>
                    <Select onValueChange={setSelectedGradeForNewSubject} required>
                       <SelectTrigger className="col-span-3">
                         <SelectValue placeholder="Select a grade" />
                       </SelectTrigger>
                       <SelectContent>
                         {grades.map((grade) => (
                          <SelectItem key={grade.id} value={grade.id}>
                            {grade.name}
                          </SelectItem>
                         ))}
                       </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subject-name" className="text-right">
                      Subject Name
                    </Label>
                    <Input
                      id="subject-name"
                      name="subject-name"
                      placeholder="e.g., History"
                      className="col-span-3"
                      value={subjectName}
                      onChange={handleSubjectNameChange}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subject-code" className="text-right">
                      Code
                    </Label>
                    <Input
                      id="subject-code"
                      name="subject-code"
                      placeholder="e.g., HIST"
                      className="col-span-3"
                      value={subjectCode}
                      onChange={(e) => setSubjectCode(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit">Add Subject</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {grades.map((grade) => (
            <TabsTrigger key={grade.id} value={grade.id}>
              {grade.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {grades.map((grade) => (
          <TabsContent key={grade.id} value={grade.id}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
              {grade.sections.map((section) => (
                <Card key={section.id}>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Section {section.name}</CardTitle>
                      <CardDescription>
                        Homeroom Teacher: {section.homeroomTeacher}
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Edit Section</DropdownMenuItem>
                        <DropdownMenuItem>Assign Teacher</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          Delete Section
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardHeader>
                  <CardContent>
                    <h4 className="font-semibold mb-2 text-sm">Subjects</h4>
                    <div className="space-y-2">
                      {section.subjects.map((subject) => (
                        <div
                          key={subject.id}
                          className="flex justify-between items-center p-2 rounded-md bg-muted/50"
                        >
                          <div>
                            <p className="font-medium">{subject.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Teacher: {subject.teacher}
                            </p>
                          </div>
                          <Badge variant="secondary">{subject.id}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
             {grade.sections.length === 0 && (
                <div className="text-center py-16 text-muted-foreground bg-card rounded-lg mt-4">
                  <p>No sections found for this grade.</p>
                  <Button variant="link">Add a Section</Button>
                </div>
              )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

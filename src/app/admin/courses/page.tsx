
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
import { schoolStructure } from "@/lib/data";

export default function AdminCoursesPage() {
  const [grades] = useState(schoolStructure);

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
          <Button variant="outline">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Grade
          </Button>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Subject
          </Button>
        </div>
      </div>

      <Tabs defaultValue={grades[0]?.id || ""}>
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

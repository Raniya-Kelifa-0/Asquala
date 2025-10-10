
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, UserCheck } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { users as allUsers } from "@/lib/data";
import { useMemo } from "react";
import type { User } from "@/lib/types";


const teachers = allUsers.filter(u => u.role === 'teacher');
const students = allUsers.filter(u => u.role === 'student');

const teacherWorkloadData = teachers.map(teacher => {
  const classesTaught = Array.isArray(teacher.classestaught) ? teacher.classestaught : [];
  const subjectsTaught = Array.isArray(teacher.subjects) ? teacher.subjects : [];
  
  const relevantStudents = students.filter(student => {
    return classesTaught.some(taughtClass => student.grade && taughtClass.startsWith(student.grade));
  });

  return {
    ...teacher,
    classesTaughtCount: classesTaught.length,
    subjectsTaughtCount: subjectsTaught.length,
    totalStudents: relevantStudents.length,
  };
});

const totalTeachers = teachers.length;
const totalClasses = teacherWorkloadData.reduce((acc, t) => acc + t.classesTaughtCount, 0);
const totalStudentsCount = teacherWorkloadData.reduce((acc, t) => acc + t.totalStudents, 0);
const avgClassesPerTeacher = totalTeachers > 0 ? (totalClasses / totalTeachers).toFixed(1) : '0';
const avgStudentsPerTeacher = totalTeachers > 0 ? (totalStudentsCount / totalTeachers).toFixed(1) : '0';


export default function TeacherWorkloadReportPage() {
    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/reports">Reports</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Teacher Workload</BreadcrumbPage>
                </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <div>
                <h1 className="text-3xl font-bold font-headline">Teacher Workload Report</h1>
                <p className="text-muted-foreground">An overview of teaching assignments and student distribution.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalTeachers}</div>
                        <p className="text-xs text-muted-foreground">active teaching staff</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Classes per Teacher</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{avgClassesPerTeacher}</div>
                        <p className="text-xs text-muted-foreground">across all grades</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Students per Teacher</CardTitle>
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{avgStudentsPerTeacher}</div>
                        <p className="text-xs text-muted-foreground">estimated total</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Workload Distribution Details</CardTitle>
                    <CardDescription>A detailed breakdown of assignments for each teacher.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Teacher</TableHead>
                                <TableHead className="text-center">Assigned Classes</TableHead>
                                <TableHead className="text-center">Subjects</TableHead>
                                <TableHead className="text-center">Total Students</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {teacherWorkloadData.map((teacher) => (
                            <TableRow key={teacher.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-9 w-9">
                                            <AvatarImage src={teacher.avatarurl ?? undefined} alt={teacher.name} data-ai-hint="teacher avatar" />
                                            <AvatarFallback>{teacher.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{teacher.name}</p>
                                            <p className="text-sm text-muted-foreground">{teacher.teacherid}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-center">
                                    <Badge variant="secondary">{teacher.classesTaughtCount}</Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                    <Badge variant="secondary">{teacher.subjectsTaughtCount}</Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                    <Badge variant="outline">{teacher.totalStudents}</Badge>
                                </TableCell>
                            </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

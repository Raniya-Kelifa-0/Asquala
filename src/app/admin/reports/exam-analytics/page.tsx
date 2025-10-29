
'use client';

import { useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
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
import { Percent, CheckCircle, Star, ArrowRight } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

// Mock data for the report
const scoreDistributionData = [
  { range: "0-49", count: 5 },
  { range: "50-59", count: 12 },
  { range: "60-69", count: 25 },
  { range: "70-79", count: 35 },
  { range: "80-89", count: 42 },
  { range: "90-100", count: 28 },
];

const topStudentsData = [
    { name: "Robel Girma", grade: "Grade 12", score: 98, avatarurl: "https://api.dicebear.com/8.x/micah/svg?seed=Robel" },
    { name: "Mekdes Hailu", grade: "Grade 9", score: 97, avatarurl: "https://api.dicebear.com/8.x/micah/svg?seed=Mekdes" },
    { name: "Yonas Getachew", grade: "Grade 7", score: 96, avatarurl: "https://api.dicebear.com/8.x/micah/svg?seed=Yonas" },
];

export default function ExamAnalyticsReportPage() {
    const [selectedExam, setSelectedExam] = useState("midterm_q1_2024");
    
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
                    <BreadcrumbPage>Exam Analytics</BreadcrumbPage>
                </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <div>
                <h1 className="text-3xl font-bold font-headline">Exam Analytics Report</h1>
                <p className="text-muted-foreground">A detailed breakdown of exam performance.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Filter Report</CardTitle>
                    <CardDescription>Select an exam to view its detailed analytics.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-4">
                    <Select defaultValue={selectedExam} onValueChange={setSelectedExam}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select Exam" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="midterm_q1_2024">Quarter 1 Midterm Exam (2024)</SelectItem>
                            <SelectItem value="final_q1_2024">Quarter 1 Final Exam (2024)</SelectItem>
                            <SelectItem value="midterm_q2_2024">Quarter 2 Midterm Exam (2024)</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button>
                        <ArrowRight className="mr-2 h-4 w-4" />
                        Generate
                    </Button>
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                        <Percent className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">78.4%</div>
                        <p className="text-xs text-muted-foreground">across all grades</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">91.2%</div>
                        <p className="text-xs text-muted-foreground">135 out of 148 students passed</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Highest Score</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">98%</div>
                        <p className="text-xs text-muted-foreground">achieved by Robel Girma</p>
                    </CardContent>
                </Card>
            </div>

             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Score Distribution</CardTitle>
                        <CardDescription>Number of students in each score range.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[350px] w-full">
                        <ResponsiveContainer>
                            <BarChart data={scoreDistributionData}>
                                <XAxis dataKey="range" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} label={{ value: 'No. of Students', angle: -90, position: 'insideLeft', offset: 0, style: { textAnchor: 'middle', fill: '#888' } }} />
                                <Tooltip cursor={{fill: 'hsl(var(--accent))', opacity: 0.1}} contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }} />
                                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                 <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Top Performers</CardTitle>
                        <CardDescription>Highest scores on this exam.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableBody>
                                {topStudentsData.map((student) => (
                                <TableRow key={student.name}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9">
                                                <AvatarImage src={student.avatarurl} alt={student.name} data-ai-hint="student avatar" />
                                                <AvatarFallback>{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{student.name}</p>
                                                <p className="text-sm text-muted-foreground">{student.grade}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge className="text-base font-bold w-16 justify-center bg-green-100 text-green-800">{student.score}%</Badge>
                                    </TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

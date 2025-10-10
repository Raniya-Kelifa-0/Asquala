
'use client';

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
import { GraduationCap, TrendingUp, User, Star } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

// Mock data for the report
const gradePerformanceData = [
  { grade: "Grade 1", averageScore: 88.5 },
  { grade: "Grade 2", averageScore: 89.2 },
  { grade: "Grade 3", averageScore: 90.1 },
  { grade: "Grade 4", averageScore: 85.7 },
  { grade: "Grade 5", averageScore: 88.0 },
  { grade: "Grade 6", averageScore: 87.3 },
  { grade: "Grade 7", averageScore: 85.9 },
  { grade: "Grade 8", averageScore: 83.1 },
  { grade: "Grade 9", averageScore: 86.4 },
  { grade: "Grade 10", averageScore: 89.8 },
  { grade: "Grade 11", averageScore: 87.5 },
  { gradeভিংరాయబడినది

'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, Star, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { users as allUsers } from '@/lib/data';
import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function TutorDirectory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [subjectFilter, setFilter] = useState("all");

  const tutors = useMemo(() => {
    return allUsers.filter(u => u.role === 'teacher').filter(t => {
      const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSubject = subjectFilter === 'all' || t.subjects?.includes(subjectFilter);
      return matchesSearch && matchesSubject;
    });
  }, [searchTerm, subjectFilter]);

  const allSubjects = useMemo(() => {
    const subjects = new Set<string>();
    allUsers.filter(u => u.role === 'teacher').forEach(t => t.subjects?.forEach(s => subjects.add(s)));
    return Array.from(subjects).sort();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Find Your Perfect Tutor</h1>
        <p className="text-muted-foreground mt-2">Connect with Fayda-verified experts for every subject.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name..." 
            className="pl-9" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={subjectFilter} onValueChange={setFilter}>
          <SelectTrigger className="w-full md:w-64">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="All Subjects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {tutors.map(tutor => (
          <Card key={tutor.id} className="flex flex-col h-full hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-start gap-4">
              <Avatar className="h-14 w-14">
                <AvatarImage src={tutor.avatarurl || ''} />
                <AvatarFallback>{tutor.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">{tutor.name}</h3>
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="h-3 w-3 fill-current" />
                    <span className="text-sm font-bold">{tutor.rating}</span>
                  </div>
                </div>
                {tutor.verifiedByFayda && (
                  <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                    <ShieldCheck className="h-3 w-3 mr-1" /> Fayda Verified
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-3">{tutor.bio}</p>
              <div className="flex flex-wrap gap-1">
                {tutor.subjects?.map(s => <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>)}
              </div>
            </CardContent>
            <div className="p-6 pt-0 border-t mt-auto">
              <div className="flex items-center justify-between py-4">
                <div>
                  <div className="text-xl font-bold">{tutor.hourlyRate} ETB</div>
                  <p className="text-xs text-muted-foreground font-medium">per hour</p>
                </div>
                <Button>Connect Now</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}


'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Search, MessageSquare, ShieldCheck, ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getSessionUser } from '@/lib/auth';
import { users as allUsers } from '@/lib/data';
import type { User } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export default function ParentDashboard() {
  const [parent, setParent] = useState<User | null>(null);
  const [verifiedTutors, setVerifiedTutors] = useState<User[]>([]);

  useEffect(() => {
    const session = getSessionUser();
    if (session.user && session.user.role === 'parent') {
      setParent(session.user);
      const tutors = allUsers.filter(u => u.role === 'teacher' && u.verifiedByFayda);
      setVerifiedTutors(tutors.slice(0, 3));
    }
  }, []);

  if (!parent) return null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-headline">Welcome back, {parent.name.split(' ')[0]}!</h1>
        <p className="text-muted-foreground mt-2">Find and manage high-quality tutors for your children.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Children</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{parent.childrenIds?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
          </CardContent>
        </Card>
        <Card className="md:col-span-2 border-primary/20 bg-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-primary">Verification Hub</CardTitle>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">All our top tutors are verified via <strong>Fayda National ID</strong> for your child's safety.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold font-headline">Top Verified Tutors</h2>
            <Button variant="link" asChild>
              <Link href="/parent/tutors">View all tutors <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid gap-4">
            {verifiedTutors.map(tutor => (
              <Card key={tutor.id} className="hover:border-primary transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={tutor.avatarurl || ''} />
                      <AvatarFallback>{tutor.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-lg">{tutor.name}</h3>
                        <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                          <ShieldCheck className="h-3 w-3 mr-1" /> Fayda Verified
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{tutor.bio}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {tutor.subjects?.map(s => <Badge key={s} variant="outline">{s}</Badge>)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold">{tutor.hourlyRate} ETB</div>
                      <p className="text-xs text-muted-foreground">per hour</p>
                      <div className="flex items-center justify-end gap-1 mt-1 text-yellow-500">
                        <Star className="h-3 w-3 fill-current" />
                        <span className="text-sm font-bold">{tutor.rating}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <aside className="space-y-4">
          <h2 className="text-2xl font-bold font-headline">Your Children</h2>
          <Card>
            <CardHeader>
              <CardTitle>Dawit Lemma</CardTitle>
              <CardDescription>Grade 8 Student</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Attendance</span>
                <span className="font-bold text-green-600">95%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Avg Score</span>
                <span className="font-bold text-primary">85%</span>
              </div>
              <Button className="w-full" variant="outline" asChild>
                <Link href="/parent/dawit-report">Detailed Progress</Link>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

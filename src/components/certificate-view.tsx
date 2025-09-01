
"use client";

import type { Grade } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Star, Award, MessageSquare } from "lucide-react";
import Image from "next/image";

interface CertificateViewProps {
  studentName: string;
  studentGrade: string;
  grades: Grade[];
}

export function CertificateView({ studentName, studentGrade, grades }: CertificateViewProps) {
  const averageScore = grades.reduce((acc, g) => acc + g.grade, 0) / grades.length;
  const rank = 3; // Mock data for rank

  return (
    <div className="bg-card text-card-foreground p-8 relative overflow-hidden rounded-lg">
       <div className="absolute inset-0 bg-[url('https://www.toptal.com/designers/subtlepatterns/uploads/confetti-doodles.png')] opacity-10"></div>
       <div className="relative z-10">
        <header className="text-center mb-6">
            <div className="flex justify-center items-center gap-4">
                <Image src="/asq.png" alt="School Logo" width={50} height={50} data-ai-hint="logo" />
                <div>
                    <h1 className="text-3xl font-bold font-headline text-primary">Asquala International Academy</h1>
                    <p className="text-muted-foreground">Certificate of Achievement</p>
                </div>
            </div>
        </header>

        <main className="space-y-6">
            <div className="text-center">
                <p className="text-lg">This certificate is proudly presented to</p>
                <h2 className="text-4xl font-bold font-headline animate-gradient bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] bg-clip-text text-transparent my-2">{studentName}</h2>
                <p className="text-lg">for outstanding academic performance in <span className="font-semibold">{studentGrade}</span>.</p>
            </div>

            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-center gap-2 text-primary">
                            <Star />
                            Average Score
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-5xl font-bold">{averageScore.toFixed(1)}%</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-center gap-2 text-accent">
                            <Award />
                            Class Rank
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                         <p className="text-5xl font-bold">#{rank}</p>
                    </CardContent>
                </Card>
            </div>

            <Card className="bg-background/50">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquare />
                        Teacher's Remarks
                    </CardTitle>
                    <CardDescription>Comments on conduct and overall performance.</CardDescription>
                </CardHeader>
                <CardContent>
                    <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
                        "Mohammed has shown exceptional dedication and a strong sense of curiosity this term. His active participation in class discussions is commendable. He is a respectful and collaborative student with great potential. Keep up the fantastic work!"
                    </blockquote>
                </CardContent>
            </Card>
        </main>
        
        <footer className="text-center mt-8">
            <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Asquala International Academy. All rights reserved.</p>
        </footer>
       </div>
    </div>
  );
}

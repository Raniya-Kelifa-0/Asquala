
"use client";

import Link from "next/link"
import { GraduationCap, Briefcase, Shield } from "lucide-react"
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Logo from "@/components/logo"
import { HelpGuider } from "@/components/help-guider"
import Image from "next/image";
import { cn } from "@/lib/utils";

function AnimatedHelper() {
  const [isVisible, setIsVisible] = useState(false);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const hasSeenAnimation = localStorage.getItem('hasSeenHelperAnimation');
    if (!hasSeenAnimation) {
      // Show the animation
      const timer1 = setTimeout(() => setIsVisible(true), 500);
      // Set it to start fading out
      const timer2 = setTimeout(() => {
        setIsFading(true);
      }, 12000); // Stays for 12 seconds
      // Hide it completely after fade
      const timer3 = setTimeout(() => {
        setIsVisible(false);
        localStorage.setItem('hasSeenHelperAnimation', 'true');
      }, 13000); // 1s fade duration

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div className={cn("fixed bottom-24 right-6 z-40 animate-float transition-opacity duration-1000", isFading ? "opacity-0" : "opacity-100")}>
      <div className="relative">
        <div className="absolute -top-24 right-0 w-52 bg-card border rounded-lg p-3 shadow-lg">
           <p className="text-sm text-center text-card-foreground">
            Hello! I'm your helper for this demo. If you need assistance, just click the pulsing icon! Let's begin.
           </p>
           <div className="absolute bottom-[-10px] right-8 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-border"></div>
        </div>

        <svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <g>
            <circle cx="50" cy="50" r="40" fill="hsl(var(--primary))"/>
            <circle cx="50" cy="55" r="28" fill="hsl(var(--card))"/>
            
            <circle cx="38" cy="45" r="5" fill="hsl(var(--foreground))" className="animate-blink" />
            <circle cx="62" cy="45" r="5" fill="hsl(var(--foreground))" className="animate-blink" />
            
            <path d="M 45 60 Q 50 65 55 60" stroke="hsl(var(--foreground))" strokeWidth="2" fill="none" />
            
            <path d="M 20 55 C 10 70, 10 80, 25 80" stroke="hsl(var(--primary))" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M 80 55 C 90 70, 90 80, 75 80" stroke="hsl(var(--primary))" strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export default function RoleSelectionPage() {
  const roles = [
    { name: "Student", href: "/login/student", icon: GraduationCap },
    { name: "Teacher", href: "/login/teacher", icon: Briefcase },
    { name: "Admin", href: "/login/admin", icon: Shield },
  ]

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card id="role-selection-card" className="mx-auto w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mb-4 flex justify-center">
            <Logo className="w-20 h-20" />
          </div>
          <CardTitle className="text-2xl font-headline">Welcome to Asquala</CardTitle>
          <CardDescription>
            Please select your role to sign in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {roles.map((role) => (
              <Button key={role.name} asChild size="lg" variant="outline">
                <Link href={role.href}>
                  <role.icon className="mr-2 h-5 w-5" />
                  Sign in as a {role.name}
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
      <AnimatedHelper />
      <HelpGuider />
    </div>
  )
}

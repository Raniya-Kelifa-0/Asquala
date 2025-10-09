
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

// A simple SVG component for the cute robot illustration
const LostRobot = () => (
  <svg width="120" height="120" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M25 40C25 34.4772 29.4772 30 35 30H65C70.5228 30 75 34.4772 75 40V70H25V40Z" fill="hsl(var(--secondary))" stroke="hsl(var(--foreground))" strokeWidth="2"/>
    <path d="M35 20C35 17.2386 37.2386 15 40 15H60C62.7614 15 65 17.2386 65 20V30H35V20Z" fill="hsl(var(--secondary))" stroke="hsl(var(--foreground))" strokeWidth="2"/>
    <circle cx="45" cy="50" r="4" fill="hsl(var(--primary))"/>
    <circle cx="55" cy="50" r="4" fill="hsl(var(--primary))"/>
    <line x1="40" y1="60" x2="60" y2="60" stroke="hsl(var(--muted-foreground))" strokeWidth="2" strokeLinecap="round"/>
    <rect x="20" y="70" width="60" height="5" rx="2.5" fill="hsl(var(--muted))" stroke="hsl(var(--foreground))" strokeWidth="2"/>
    <path d="M15 75H85" stroke="hsl(var(--foreground))" strokeWidth="2" strokeLinecap="round"/>
    <path d="M45 15L30 5" stroke="hsl(var(--foreground))" strokeWidth="2" strokeLinecap="round"/>
    <path d="M50 15V10" stroke="hsl(var(--foreground))" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);


export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md text-center shadow-lg">
            <CardHeader>
                <div className="mx-auto p-4 rounded-full w-fit">
                    <LostRobot />
                </div>
                <CardTitle className="mt-4 text-3xl font-bold font-headline">404 - Page Lost in Space</CardTitle>
                <CardDescription>Oops! It seems the page you are looking for has wandered off.</CardDescription>
            </CardHeader>
            <CardContent>
               <p className="text-muted-foreground">
                Our little robot couldn't find the page you requested. Let's get you back on track.
               </p>
            </CardContent>
            <CardFooter className="justify-center">
                <Button asChild>
                    <Link href="/">Go to Homepage</Link>
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}

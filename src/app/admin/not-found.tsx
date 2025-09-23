'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md text-center">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <TriangleAlert className="w-12 h-12 text-primary" />
                </div>
                <CardTitle className="mt-4 text-3xl font-bold">Page Not Found</CardTitle>
                <CardDescription>The page you are looking for does not seem to exist.</CardDescription>
            </CardHeader>
            <CardContent>
               <p className="text-muted-foreground">
                It looks like you have stumbled upon a page that is not available. Please check the URL or go back to the main dashboard.
               </p>
            </CardContent>
            <CardFooter className="justify-center">
                <Button asChild>
                    <Link href="/admin">Go to Dashboard</Link>
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}

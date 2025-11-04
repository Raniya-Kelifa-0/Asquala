
"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/lib/types";
import { Loader2, Camera, User as UserIcon } from "lucide-react";

export default function TeacherProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUser = async () => {
        setIsLoading(true);
        const token = localStorage.getItem("authToken");
        if (token) {
            try {
                const sessionRes = await fetch('/api/auth/session', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!sessionRes.ok) throw new Error('Session validation failed.');
                const { user: loggedInUser } = await sessionRes.json();

                if (loggedInUser && loggedInUser.role === 'teacher') {
                    setUser(loggedInUser);
                } else {
                    throw new Error("User is not a teacher or could not be found.");
                }
            } catch (err) {
                console.error("Failed to fetch user", err);
            }
        }
        setIsLoading(false);
    }
    fetchUser();
  }, []);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully.",
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <div>Could not load user profile. Please try logging in again.</div>;
  }

  return (
    <div className="space-y-8">
      <div id="profile-header">
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
        <p className="text-muted-foreground">
          View and manage your personal information.
        </p>
      </div>

      <form onSubmit={handleUpdateProfile}>
        <Card id="profile-card">
          <CardHeader>
            <CardTitle>Personal Details</CardTitle>
            <CardDescription>
              Update your photo and personal information here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div id="profile-avatar-section" className="flex items-center gap-6">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={user.avatarurl!} alt={user.name} />
                  <AvatarFallback>{user.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                </Avatar>
                <Button
                  size="icon"
                  variant="outline"
                  className="absolute bottom-0 right-0 rounded-full h-8 w-8"
                  type="button"
                >
                  <Camera className="h-4 w-4" />
                  <span className="sr-only">Change photo</span>
                </Button>
              </div>
               <div className="flex-grow space-y-1">
                 <h2 className="text-2xl font-semibold">{user.name}</h2>
                 <p className="text-muted-foreground">{user.email}</p>
                 <p className="text-sm font-medium text-primary capitalize">{user.role}</p>
               </div>
            </div>

            <div id="profile-info-fields" className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" defaultValue={user.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" defaultValue={user.email!} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" defaultValue={user.phone_number!} />
              </div>
               <div className="space-y-2">
                <Label htmlFor="teacherId">Teacher ID</Label>
                <Input id="teacherId" defaultValue={user.teacherid!} disabled />
              </div>
            </div>
            
             <div id="profile-password-section" className="space-y-2">
              <Label>Change Password</Label>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input type="password" placeholder="New Password" />
                <Input type="password" placeholder="Confirm New Password" />
               </div>
            </div>

          </CardContent>
          <CardFooter id="profile-save-button">
            <Button type="submit">Save Changes</Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

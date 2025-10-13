
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { announcements, users } from "@/lib/data"
import Link from "next/link"
import { Bell, User as UserIcon, LogOut, Settings, LayoutGrid } from "lucide-react"
import { ThemeSwitcher } from "@/components/theme-switcher";
import { useEffect, useState } from "react";
import type { User } from "@/lib/types";
import { useRouter } from "next/navigation";


export function UserNav() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  
  useEffect(() => {
    const fetchUser = async () => {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                // Instead of decoding client-side, we can have a lightweight API
                // endpoint that verifies the token and returns the user object.
                // For now, let's find the user from the mock data based on a stored identifier.
                const loginResponse = await fetch('/api/login');
                const { user } = await loginResponse.json();
                if (user) {
                  setCurrentUser(user);
                }
            } catch (error) {
                console.error("Failed to fetch user", error);
                // Clear invalid token
                localStorage.removeItem('authToken');
            }
        }
        setIsLoading(false);
    }
    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setCurrentUser(null);
    router.push('/');
  };
  
  if (isLoading) {
    return <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />;
  }

  if (!currentUser) {
    return (
      <Button variant="ghost" asChild>
        <Link href="/">Sign In</Link>
      </Button>
    )
  }

  const getRoleSpecificPath = (path: string) => {
    switch (currentUser.role) {
        case 'admin':
            return `/admin/${path}`;
        case 'teacher':
            return `/teacher/${path}`;
        case 'student':
            return `/dashboard/${path}`;
        default:
            return `/${path}`;
    }
  }

  const getDashboardPath = () => {
     switch (currentUser.role) {
        case 'admin':
            return `/admin`;
        case 'teacher':
            return `/teacher`;
        case 'student':
            return `/dashboard`;
        default:
            return `/`;
    }
  }

  const initials = currentUser.name.split(' ').map(n => n[0]).join('');

  return (
    <div className="flex items-center space-x-2 sm:space-x-4">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative rounded-full h-8 w-8 sm:h-9 sm:w-9">
            <Bell className="h-5 w-5" />
            {announcements.length > 0 && (
              <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                {announcements.length}
              </span>
            )}
            <span className="sr-only">View announcements</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel>Announcements</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {announcements.map((announcement) => (
            <DropdownMenuItem key={announcement.id}>
              <div className="flex flex-col">
                <span className="font-semibold">{announcement.title}</span>
                <p className="text-sm text-muted-foreground">{announcement.content}</p>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
           <Button variant="ghost" className="relative h-8 w-8 rounded-full">
            <Avatar className="h-8 w-8">
              <AvatarImage src={currentUser.avatarurl ?? undefined} alt={currentUser.name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{currentUser.name}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {currentUser.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
             <DropdownMenuItem asChild>
                <Link href={getDashboardPath()}><LayoutGrid className="mr-2 h-4 w-4" />Dashboard</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <Link href={getRoleSpecificPath('profile')}><UserIcon className="mr-2 h-4 w-4" />Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <Link href={getRoleSpecificPath('settings')}><Settings className="mr-2 h-4 w-4" />Settings</Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ThemeSwitcher />
    </div>
  )
}

    

"use client";

import Link from "next/link"
import { GraduationCap, Briefcase, Shield, UserCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Logo from "@/components/logo"
import { TourButton } from "@/components/tour-button"

export default function RoleSelectionPage() {
  const roles = [
    { name: "Parent", href: "/login/parent", icon: UserCircle, description: "Connect with verified tutors for your children." },
    { name: "Student", href: "/login/student", icon: GraduationCap, description: "Access your lessons, quizzes, and grades." },
    { name: "Tutor", href: "/login/teacher", icon: Briefcase, description: "Manage your classes and connect with students." },
    { name: "Admin", href: "/login/admin", icon: Shield, description: "School-wide management and analytics." },
  ]

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card id="role-selection-card" className="mx-auto w-full max-w-lg shadow-lg">
        <CardHeader className="text-center">
          <div className="mb-4 flex justify-center">
            <Logo className="w-20 h-20" />
          </div>
          <CardTitle className="text-2xl font-headline">Welcome to Asquala</CardTitle>
          <CardDescription>
            The verified tutor connection and learning platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {roles.map((role) => (
              <Button key={role.name} asChild variant="outline" className="h-auto p-4 flex flex-col items-start text-left gap-1 hover:border-primary hover:bg-primary/5">
                <Link href={role.href}>
                  <div className="flex items-center gap-2 font-bold text-lg">
                    <role.icon className="h-5 w-5 text-primary" />
                    Sign in as a {role.name}
                  </div>
                  <p className="text-sm text-muted-foreground font-normal">
                    {role.description}
                  </p>
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
      <TourButton />
    </div>
  )
}

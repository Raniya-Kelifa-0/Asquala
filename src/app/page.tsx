
"use client";

import Link from "next/link"
import { GraduationCap, Briefcase, Shield } from "lucide-react"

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
      <TourButton />
    </div>
  )
}

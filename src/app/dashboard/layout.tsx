
"use client"
import Link from "next/link"
import {
  Book,
  GraduationCap,
  LayoutGrid,
  ClipboardCheck,
  Settings,
  Bell,
  MessageSquare,
  Calendar,
  User as UserIcon,
} from "lucide-react"

import Logo from "@/components/logo"
import { UserNav } from "@/components/user-nav"
import { Input } from "@/components/ui/input"
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { usePathname } from "next/navigation"
import { schoolName } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { HelpGuider } from "@/components/help-guider"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, tooltip: "Dashboard" },
    { href: "/dashboard/courses", label: "Courses", icon: Book, tooltip: "Courses" },
    { href: "/dashboard/grades", label: "Grades & Results", icon: GraduationCap, tooltip: "Grades & Results" },
    { href: "/dashboard/quizzes", label: "Quizzes & Practice Tests", icon: ClipboardCheck, tooltip: "Quizzes & Practice Tests" },
    { href: "/dashboard/calendar", label: "School Calendar", icon: Calendar, tooltip: "School Calendar" },
    { href: "/dashboard/messaging", label: "Messaging", icon: MessageSquare, tooltip: "Messaging" },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell, tooltip: "Notifications" },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader>
             <div className="px-3 py-2">
              <p className="font-semibold text-muted-foreground group-data-[collapsible=icon]:hidden">Student Portal</p>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))}
                    tooltip={item.tooltip}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Profile" isActive={pathname === '/dashboard/profile'}>
                        <Link href="/dashboard/profile">
                            <UserIcon />
                            <span>Profile</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Settings" isActive={pathname === '/dashboard/settings'}>
                        <Link href="/dashboard/settings">
                            <Settings />
                            <span>Settings</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
             <Separator className="my-2" />
             <div className="flex items-center justify-center p-2 group-data-[collapsible=icon]:p-0">
                <Logo className="group-data-[collapsible=icon]:size-8" />
                <span className="font-semibold text-lg group-data-[collapsible=icon]:hidden ml-2">{schoolName}</span>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-1 flex-col">
          <header id="main-header" className="flex h-14 items-center gap-4 border-b bg-muted px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
            <SidebarTrigger />
            <div className="w-full flex-1">
              {/* Search bar removed */}
            </div>
            <UserNav />
          </header>
          <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 bg-background">
            {children}
          </main>
          <HelpGuider />
        </div>
      </div>
    </SidebarProvider>
  )
}

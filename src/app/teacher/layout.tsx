
"use client"
import Link from "next/link"
import {
  BookOpen,
  ClipboardCheck,
  LayoutGrid,
  MessageSquare,
  Sparkles,
  Calendar,
  Settings,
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
  SidebarTrigger,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { usePathname } from "next/navigation"
import { schoolName } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { HelpGuider } from "@/components/help-guider"

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();

  const menuItems = [
    { href: "/teacher", label: "Dashboard", icon: LayoutGrid, tooltip: "Dashboard" },
    { href: "/teacher/classes", label: "My Classes", icon: BookOpen, tooltip: "My Classes" },
    { href: "/teacher/grades", label: "Gradebook", icon: ClipboardCheck, tooltip: "Gradebook" },
    { href: "/teacher/calendar", label: "School Calendar", icon: Calendar, tooltip: "School Calendar" },
    // { href: "/teacher/feedback", label: "AI Feedback", icon: Sparkles, tooltip: "AI Feedback" },
    { href: "/teacher/messaging", label: "Messaging", icon: MessageSquare, tooltip: "Messaging" },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader>
             <div className="px-3 py-2">
              <p className="font-semibold text-muted-foreground group-data-[collapsible=icon]:hidden">Teacher Panel</p>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href || (item.href !== "/teacher" && pathname.startsWith(item.href))}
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
                    <SidebarMenuButton asChild tooltip="Profile" isActive={pathname === '/teacher/profile'}>
                        <Link href="/teacher/profile">
                            <UserIcon />
                            <span>Profile</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton asChild tooltip="Settings" isActive={pathname === '/teacher/settings'}>
                        <Link href="/teacher/settings">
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

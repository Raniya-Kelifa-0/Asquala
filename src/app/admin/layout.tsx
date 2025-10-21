"use client"
import Link from "next/link"
import {
  Users,
  BookOpen,
  Settings,
  LayoutGrid,
  Bell,
  GraduationCap,
  ClipboardCheck,
  LineChart,
  MessageSquare,
  Banknote,
  Calendar,
  LogOut,
  Clock,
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
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { usePathname, useRouter } from "next/navigation"
import { schoolName } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { TourButton } from "@/components/tour-button"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    router.push('/login');
  };

  const menuItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutGrid, tooltip: "Dashboard" },
    { href: "/admin/students", label: "Students", icon: GraduationCap, tooltip: "Students" },
    { href: "/admin/teachers", label: "Teachers", icon: Users, tooltip: "Teachers" },
    { href: "/admin/courses", label: "Classes & Subjects", icon: BookOpen, tooltip: "Classes & Subjects" },
    { href: "/admin/exams", label: "Exams & Assessments", icon: ClipboardCheck, tooltip: "Exams & Assessments" },
    { href: "/admin/calendar", label: "School Calendar", icon: Calendar, tooltip: "School Calendar" },
    { href: "/admin/reports", label: "Reports & Analytics", icon: LineChart, tooltip: "Reports & Analytics" },
    { href: "/admin/announcements", label: "Communication", icon: MessageSquare, tooltip: "Communication" },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader className="flex items-center gap-2">
            <Logo className="group-data-[state=collapsed]:block hidden" />
            <span className="font-semibold text-lg group-data-[state=collapsed]:hidden">{schoolName}</span>
            <SidebarTrigger className="ml-auto" />
          </SidebarHeader>
          <SidebarSeparator className="my-0" />
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href) && item.href !== "#")}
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
          <SidebarSeparator />
          <SidebarFooter>
            <SidebarContent>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip="Profile" isActive={pathname === '/admin/profile'}>
                            <Link href="/admin/profile">
                                <UserIcon />
                                <span>Profile</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip="Settings" isActive={pathname === '/admin/settings'}>
                            <Link href="/admin/settings">
                                <Settings />
                                <span>Settings</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
                        <LogOut />
                        <span>Logout</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
             </SidebarContent>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-1 flex-col">
          <header id="main-header" className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
            <SidebarTrigger />
            <div className="w-full flex-1">
              {/* Search bar removed */}
            </div>
            <UserNav />
          </header>
          <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 bg-muted/40">
            {children}
          </main>
        </div>
      </div>
      <TourButton />
    </SidebarProvider>
  )
}

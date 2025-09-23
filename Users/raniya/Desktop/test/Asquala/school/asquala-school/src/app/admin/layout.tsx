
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
  Search,
  Calendar,
  LogOut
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
  useSidebar,
} from "@/components/ui/sidebar"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

const schoolName = process.env.SCHOOL_NAME;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname();
  const router = useRouter();
  const sidebar = useSidebar();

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
        <SidebarHeader>
          <div className="flex flex-col items-center px-2 py-4">
            <Logo
              className={cn(
                "transition-all duration-300",
                sidebar?.state === "collapsed" ? "w-10 h-10" : "w-16 h-16"
              )}
            />
            <p className="font-semibold text-lg text-center text-muted-foreground group-data-[collapsible=icon]:hidden mt-1">
              Admin Panel
            </p>
          </div>
        </SidebarHeader>
          <Separator className="my-2" />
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
          <SidebarFooter>
            <SidebarMenu>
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
            <Separator className="my-2" />
             <div className="flex items-center justify-center gap-2 p-2">
           
                <span className="font-semibold text-sm group-data-[collapsible=icon]:hidden">{schoolName}</span>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-1 flex-col">
          <header className="flex h-14 items-center gap-4 border-b bg-muted px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
            <SidebarTrigger />
            <div className="w-full flex-1">
               <form>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search anything..."
                    className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                  />
                </div>
              </form>
            </div>
             <Button variant="ghost" size="icon" asChild>
                <Link href="/admin/calendar">
                    <Calendar className="h-5 w-5" />
                    <span className="sr-only">School Calendar</span>
                </Link>
            </Button>
            <UserNav />
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}

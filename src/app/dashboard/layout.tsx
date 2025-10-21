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
  LogOut,
  User as UserIcon,
} from "lucide-react"

import Logo from "@/components/logo"
import { UserNav } from "@/components/user-nav"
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
import { Separator } from "@/components/ui/separator"
import { TourButton } from "@/components/tour-button"

export default function DashboardLayout({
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
    { href: "/dashboard", label: "Dashboard", icon: LayoutGrid, tooltip: "Dashboard" },
    { href: "/dashboard/courses", label: "Courses", icon: Book, tooltip: "Courses" },
    { href: "/dashboard/grades", label: "Grades & Results", icon: GraduationCap, tooltip: "Grades & Results" },
    { href: "/dashboard/quizzes", label: "Quizzes & Practice Tests", icon: ClipboardCheck, tooltip: "Quizzes & Practice Tests" },
    { href: "/dashboard/calendar", label: "School Calendar", icon: Calendar, tooltip: "School Calendar" },
    { href: "/dashboard/messaging", label: "Messaging", icon: MessageSquare, tooltip: "Messaging" },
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
          <SidebarSeparator />
          <SidebarFooter>
            <SidebarContent>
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

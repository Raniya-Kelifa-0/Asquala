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
  LogOut,
  User as UserIcon,
  Wand2,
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
  SidebarTrigger,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { usePathname, useRouter } from "next/navigation"
import { schoolName } from "@/lib/data"
import { Separator } from "@/components/ui/separator"
import { TourButton } from "@/components/tour-button"

export default function TeacherLayout({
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
    { href: "/teacher", label: "Dashboard", icon: LayoutGrid, tooltip: "Dashboard" },
    { href: "/teacher/classes", label: "My Classes", icon: BookOpen, tooltip: "My Classes" },
    { href: "/teacher/grades", label: "Gradebook", icon: ClipboardCheck, tooltip: "Gradebook" },
    { href: "/teacher/quizzes/generate", label: "AI Quiz Generator", icon: Wand2, tooltip: "AI Quiz Generator" },
    { href: "/teacher/calendar", label: "School Calendar", icon: Calendar, tooltip: "School Calendar" },
    // { href: "/teacher/feedback", label: "AI Feedback", icon: Sparkles, tooltip: "AI Feedback" },
    { href: "/teacher/messaging", label: "Messaging", icon: MessageSquare, tooltip: "Messaging" },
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
          <SidebarSeparator />
           <SidebarFooter>
            <SidebarContent>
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

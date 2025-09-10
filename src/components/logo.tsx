'use client';

import Image from "next/image";
import Link from "next/link";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export default function Logo() {
  // We can check the sidebar state to apply conditional classes.
  // This is a safer way to handle context-specific styling.
  const sidebar = useSidebar();
  const isCollapsed = sidebar?.state === 'collapsed';

  return (
    <Link href="/" className={cn(
        "flex items-center gap-2",
        isCollapsed ? "justify-center" : ""
    )}>
      <div className={cn(
          "relative h-[30px]",
          isCollapsed ? "w-8" : "w-[120px]"
      )}>
        <Image 
          src="/asq.png"
          alt="Asquala Logo" 
          fill
          className="object-contain"
          data-ai-hint="logo"
        />
      </div>
    </Link>
  );
}


'use client';

import Image from "next/image";
import Link from "next/link";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  const sidebar = useSidebar();
  const isCollapsed = sidebar?.state === 'collapsed';

  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-3 px-2 py-2",
        isCollapsed ? "justify-center" : ""
      )}
    >
      <Image
        src="/asq.png"
        alt="Asquala Logo"
        width={isCollapsed ? 40 : 64}
        height={isCollapsed ? 40 : 64}
        className={cn("object-contain transition-all duration-300", className)}
        priority
      />
    </Link>
  );
}

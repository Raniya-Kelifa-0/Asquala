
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
        "flex items-center gap-2",
        isCollapsed ? "justify-center" : ""
      )}
    >
      <Image
        src="/asq.png"
        alt="Asquala Logo"
        width={40}
        height={40}
        className={cn("object-contain transition-all duration-300", className)}
        priority
      />
    </Link>
  );
}

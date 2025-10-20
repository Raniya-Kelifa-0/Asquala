'use client';

import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className="flex items-center justify-center"
    >
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground", className)}>
        <GraduationCap className="h-6 w-6" />
      </div>
    </Link>
  );
}

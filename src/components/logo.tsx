
'use client';

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className="flex items-center justify-center"
    >
      <Image
        src="/asq.png"
        alt="Asquala Logo"
        width={60}
        height={60}
        className={cn("object-contain transition-all duration-300", className)}
        priority
      />
    </Link>
  );
}

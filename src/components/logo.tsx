'use client';

import Image from "next/image";
import Link from "next/link";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useState } from "react";

export default function Logo() {
  const sidebar = useSidebar();
  const isCollapsed = sidebar?.state === "collapsed";
  const [error, setError] = useState(false);

  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2",
        isCollapsed ? "justify-center" : ""
      )}
    >
      <div
        className={cn(
          "relative h-[30px]",
          isCollapsed ? "w-8" : "w-[120px]"
        )}
      >
        {!error ? (
          <Image
            src="/asq.png"
            alt="Asquala Logo"
            fill
            sizes="(max-width: 768px) 32px, 120px"
            className="object-contain"
            onError={() => setError(true)} // if Next.js Image fails
            priority
          />
        ) : (
          <img
            src="/asq.png"
            alt="Asquala Logo"
            className="h-full w-full object-contain"
          />
        )}
      </div>
    </Link>
  );
}

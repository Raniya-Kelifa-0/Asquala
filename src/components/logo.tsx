
'use client';

import Image from "next/image";
import Link from "next/link";

export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className="flex items-center justify-center"
    >
      <Image
        src="/asq.png"
        alt="Asquala Logo"
        width={40}   // fixed size
        height={40}  // fixed size
        className={`object-contain transition-all duration-300 ${className || ""}`}
        priority
      />
    </Link>
  );
}

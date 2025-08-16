import { BookOpenCheck } from "lucide-react";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2">
      <BookOpenCheck className="h-6 w-6 text-primary" />
      <span className="text-xl font-bold font-headline tracking-tight text-foreground">
        eLearnHub
      </span>
    </Link>
  );
}

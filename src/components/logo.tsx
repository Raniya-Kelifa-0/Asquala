import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2">
      <Image src="/logo.png" alt="Asquala Logo" width={32} height={32} />
      <span className="text-xl font-bold font-headline tracking-tight text-foreground">
        Asquala
      </span>
    </Link>
  );
}

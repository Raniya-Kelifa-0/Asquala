import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
      <div className="relative h-[30px] w-[120px] group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:h-8">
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

import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center h-full gap-2 group-data-[collapsible=icon]:justify-center">
      <Image 
        src="https://picsum.photos/120/30" 
        alt="Asquala Logo" 
        width={120} 
        height={30}
        className="h-auto w-auto group-data-[collapsible=icon]:w-8"
        data-ai-hint="logo"
      />
    </Link>
  );
}

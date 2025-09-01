import Image from "next/image";
import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 group-data-[collapsible=icon]:justify-center">
      <Image 
        src="https://placehold.co/120x30/2563eb/ffffff?text=Asquala" 
        alt="Asquala Logo" 
        width={120} 
        height={30} 
        className="h-auto group-data-[collapsible=icon]:w-8"
      />
    </Link>
  );
}

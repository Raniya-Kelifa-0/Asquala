
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { HelpCircle, Sparkles } from "lucide-react";
import { helpData } from "@/lib/help-data";

export function HelpGuider() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Find the most specific help content for the current path
  const matchingPath = Object.keys(helpData)
    .filter(path => pathname.startsWith(path))
    .sort((a, b) => b.length - a.length)[0]; // Sort by length to get most specific match

  const guide = helpData[matchingPath];

  if (!guide) {
    return null; // Don't show the button if no help is available for this route segment
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
      >
        <HelpCircle className="h-7 w-7" />
        <span className="sr-only">Help</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                Guider: {guide.title}
            </DialogTitle>
            <DialogDescription className="pt-2">
              {guide.content}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}

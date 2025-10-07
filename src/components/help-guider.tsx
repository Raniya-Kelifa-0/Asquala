
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Shepherd from "shepherd.js";
import { tourData } from "@/lib/tour-data";
import { Button } from "./ui/button";
import { HelpCircle } from "lucide-react";

export function HelpGuider() {
  const pathname = usePathname();

  const startTour = (isAutomatic = false) => {
    // Find the most specific tour for the current path
    const matchingPath = Object.keys(tourData)
      .filter(path => pathname.startsWith(path))
      .sort((a, b) => b.length - a.length)[0];
      
    const tourSteps = tourData[matchingPath];

    if (!tourSteps) {
      console.warn("No tour found for this path:", pathname);
      return;
    }
    
    // For automatic tours, check if it has been seen before
    const tourKey = `tour-seen-${matchingPath}`;
    if (isAutomatic) {
        const hasTourBeenSeen = localStorage.getItem(tourKey);
        if (hasTourBeenSeen) {
            return;
        }
    }

    const tour = new Shepherd.Tour({
      useModalOverlay: true,
      defaultStepOptions: {
        cancelIcon: { enabled: true },
        classes: 'shadow-md bg-popover',
        scrollTo: { behavior: 'smooth', block: 'center' }
      },
    });

    tour.addSteps(tourSteps);

    tour.on('complete', () => localStorage.setItem(tourKey, 'true'));
    tour.on('cancel', () => localStorage.setItem(tourKey, 'true'));
    
    // Check if all elements for the tour are present on the page
    const allElementsExist = tourSteps.every(step => document.querySelector(step.attachTo.element));
    if (allElementsExist) {
        tour.start();
    } else {
        console.warn("Shepherd tour could not start because some tour elements were not found on the page.");
    }
  };

  // Effect for the automatic, first-time tour
  useEffect(() => {
    // Start the tour automatically after a short delay to ensure the page is fully rendered
    const timeoutId = setTimeout(() => startTour(true), 500);

    return () => {
      clearTimeout(timeoutId);
      // This part is tricky because Shepherd doesn't have a universal "destroy" method.
      // We rely on the component unmounting to handle cleanup.
    };
  }, [pathname]);

  // This component now renders the persistent help button
  return (
    <Button
      variant="outline"
      size="icon"
      className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
      onClick={() => startTour(false)}
      aria-label="Start interactive tour"
    >
      <HelpCircle className="h-7 w-7 text-primary" />
    </Button>
  );
}

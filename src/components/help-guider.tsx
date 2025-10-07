
"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import Shepherd from "shepherd.js";
import { tourData } from "@/lib/tour-data";
import { Button } from "./ui/button";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function HelpGuider() {
  const pathname = usePathname();
  const activeTourRef = useRef<Shepherd.Tour | null>(null);

  const startTour = (isAutomatic = false) => {
    // If a tour is already active, don't start a new one
    if (activeTourRef.current && activeTourRef.current.isActive()) {
      activeTourRef.current.cancel();
    }

    // Find the most specific tour for the current path
    const matchingPath = Object.keys(tourData)
      .filter(path => pathname.startsWith(path))
      .sort((a, b) => b.length - a.length)[0];
      
    const tourSteps = tourData[matchingPath];

    if (!tourSteps) {
      // No tour for this page, so do nothing.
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

    activeTourRef.current = tour;

    const tourStepsWithButtons = tourSteps.map(step => ({
      ...step,
      buttons: step.buttons 
        ? (typeof step.buttons === 'function' ? step.buttons(tour) : step.buttons)
        : [],
    }));

    tour.addSteps(tourStepsWithButtons);

    tour.on('complete', () => {
      localStorage.setItem(tourKey, 'true');
      activeTourRef.current = null;
    });
    tour.on('cancel', () => {
      localStorage.setItem(tourKey, 'true');
      activeTourRef.current = null;
    });
    
    // Check if all elements for the tour are present on the page
    const allElementsExist = tourSteps.every(step => document.querySelector(step.attachTo.element));
    if (allElementsExist) {
        // A small delay to ensure the DOM is fully ready, especially on initial load
        setTimeout(() => tour.start(), 500);
    } else {
        console.warn("Shepherd tour could not start because some tour elements were not found on the page.");
        activeTourRef.current = null;
    }
  };

  // Effect for handling tour lifecycle on path changes
  useEffect(() => {
    // When path changes, cancel any active tour
    if (activeTourRef.current && activeTourRef.current.isActive()) {
      activeTourRef.current.cancel();
    }

    // Start the new tour automatically after a short delay
    const timeoutId = setTimeout(() => startTour(true), 500);

    return () => {
      clearTimeout(timeoutId);
      // Final cleanup when the component unmounts
      if (activeTourRef.current && activeTourRef.current.isActive()) {
        activeTourRef.current.cancel();
      }
    };
  }, [pathname]);

  return (
    <Button
      variant="outline"
      size="icon"
      className={cn(
        "fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50",
        "animate-pulse" // Apply the pulse animation
      )}
      onClick={() => startTour(false)}
      aria-label="Start interactive tour"
    >
      <HelpCircle className="h-7 w-7 text-primary" />
    </Button>
  );
}

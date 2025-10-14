"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import Shepherd from "shepherd.js";
import { tourData } from "@/lib/tour-data";
import { Button } from "./ui/button";
import { HelpCircle } from "lucide-react";

export function TourButton() {
  const pathname = usePathname();
  const activeTourRef = useRef<Shepherd.Tour | null>(null);

  const startTour = useCallback(() => {
    // If a tour is already active, cancel it before starting a new one
    if (activeTourRef.current && activeTourRef.current.isActive()) {
      activeTourRef.current.cancel();
    }
    
    // Find the tour steps that best match the current URL path
    const matchingPath = Object.keys(tourData)
      .filter(path => pathname.startsWith(path))
      .sort((a, b) => b.length - a.length)[0];
      
    const tourSteps = tourData[matchingPath];

    if (!tourSteps) {
      alert("Sorry, there's no guided tour available for this page.");
      return;
    }
    
    // Check if all required elements for the tour exist on the page
    const allElementsExist = tourSteps.every(step => {
        const element = typeof step.attachTo?.element === 'string' 
            ? document.querySelector(step.attachTo.element)
            : step.attachTo?.element;
        return !!element;
    });

    if (!allElementsExist) {
        alert("Help guide could not be loaded. Some elements on the page may still be loading. Please try again in a moment.");
        return;
    }

    const tour = new Shepherd.Tour({
      defaultStepOptions: {
        cancelIcon: { enabled: true },
        classes: 'shadow-md bg-popover',
        scrollTo: { behavior: 'smooth', block: 'center' },
        highlightClass: 'shepherd-target-wrapper',
      },
      useModalOverlay: true,
    });
    
    activeTourRef.current = tour;

    tour.addSteps(tourSteps as any);
    tour.start();
  }, [pathname]);

  // Cleanup the tour when the component unmounts
  useEffect(() => {
    return () => {
      if (activeTourRef.current && activeTourRef.current.isActive()) {
        activeTourRef.current.cancel();
      }
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Button
        variant="outline"
        size="icon"
        className="h-14 w-14 rounded-full shadow-lg bg-background/80 backdrop-blur-sm"
        onClick={startTour}
        aria-label="Start interactive tour"
      >
        <HelpCircle className="h-7 w-7 text-primary" />
      </Button>
    </div>
  );
}


"use client";

import { useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import Shepherd from "shepherd.js";
import { tourData } from "@/lib/tour-data";
import { Button } from "./ui/button";
import { HelpCircle } from "lucide-react";

export function TourButton() {
  const pathname = usePathname();
  const activeTourRef = useRef<Shepherd.Tour | null>(null);

  const startTour = useCallback(() => {
    // A small delay to ensure all elements are rendered
    setTimeout(() => {
      if (activeTourRef.current && activeTourRef.current.isActive()) {
        activeTourRef.current.cancel();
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

      const tourSteps = tourData[pathname] || tourData[pathname.substring(0, pathname.lastIndexOf('/'))] || tourData['/'];

      if (!tourSteps || tourSteps.length === 0) {
        alert("Sorry, there's no guided tour available for this page.");
        return;
      }
      
      const availableSteps = tourSteps.filter(step => {
        if (!step.attachTo?.element) return true;
        return !!document.querySelector(step.attachTo.element);
      });

      if (availableSteps.length === 0) {
        alert("Help guide could not be loaded. Some elements on the page may still be loading. Please try again in a moment.");
        return;
      }

      tour.addSteps(availableSteps as any);
      tour.start();

    }, 100); // 100ms delay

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

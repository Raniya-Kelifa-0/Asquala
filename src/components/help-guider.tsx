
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
  const [showBubble, setShowBubble] = useState(false);
  const [isBubbleVisible, setIsBubbleVisible] = useState(false);

  const startTour = (isAutomatic = false) => {
    if (activeTourRef.current && activeTourRef.current.isActive()) {
      activeTourRef.current.cancel();
    }

    const matchingPath = Object.keys(tourData)
      .filter(path => pathname.startsWith(path))
      .sort((a, b) => b.length - a.length)[0];
      
    const tourSteps = tourData[matchingPath];

    if (!tourSteps) {
      return;
    }
    
    const tourKey = `tour-seen-${matchingPath}`;
    if (isAutomatic) {
        const hasTourBeenSeen = localStorage.getItem(tourKey);
        if (hasTourBeenSeen) {
            return;
        }
    }

    const tour = new Shepherd.Tour({
      useModalOverlay: false, // This is the key change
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
    
    const allElementsExist = tourSteps.every(step => document.querySelector(step.attachTo.element));
    if (allElementsExist) {
        setTimeout(() => tour.start(), 500);
    } else {
        console.warn("Shepherd tour could not start because some tour elements were not found on the page.");
        activeTourRef.current = null;
    }
  };

  useEffect(() => {
    setIsBubbleVisible(true);
    const bubbleTimer = setTimeout(() => {
      setShowBubble(true);
    }, 1000);

    const fadeTimer = setTimeout(() => {
      setShowBubble(false);
    }, 7000);

    const visibilityTimer = setTimeout(() => {
      setIsBubbleVisible(false);
    }, 8000);

    if (activeTourRef.current && activeTourRef.current.isActive()) {
      activeTourRef.current.cancel();
    }

    const tourTimeoutId = setTimeout(() => startTour(true), 500);

    return () => {
      clearTimeout(tourTimeoutId);
      clearTimeout(bubbleTimer);
      clearTimeout(fadeTimer);
      clearTimeout(visibilityTimer);
      if (activeTourRef.current && activeTourRef.current.isActive()) {
        activeTourRef.current.cancel();
      }
    };
  }, [pathname]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-end gap-2">
      {isBubbleVisible && (
        <div
          className={cn(
            "p-3 rounded-lg shadow-lg bg-card border text-sm text-foreground transition-opacity duration-500",
            showBubble ? "opacity-100" : "opacity-0 animate-fade-out"
          )}
        >
          <p>Need a tour? <span className="font-semibold text-primary">Click me!</span></p>
        </div>
      )}
      <Button
        variant="outline"
        size="icon"
        className="h-14 w-14 rounded-full shadow-lg animate-pulse"
        onClick={() => startTour(false)}
        aria-label="Start interactive tour"
      >
        <HelpCircle className="h-7 w-7 text-primary" />
      </Button>
    </div>
  );
}

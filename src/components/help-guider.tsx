
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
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

  const startTour = useCallback((isAutomatic = false) => {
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

    // Check if all elements for the tour are present before starting
    const allElementsExist = tourSteps.every(step => {
        const element = typeof step.attachTo?.element === 'string' 
            ? document.querySelector(step.attachTo.element)
            : step.attachTo?.element;
        return !!element;
    });

    if (!allElementsExist) {
      console.warn("Shepherd tour could not start because some tour elements were not found on the page. Will retry...");
      return; // It will be retried by the useEffect's interval
    }

    const tour = new Shepherd.Tour({
      defaultStepOptions: {
        cancelIcon: { enabled: true },
        classes: 'shadow-md bg-popover',
        scrollTo: { behavior: 'smooth', block: 'center' },
        highlightClass: 'shepherd-target-wrapper',
      },
    });

    activeTourRef.current = tour;

    tour.addSteps(tourSteps);

    tour.on('complete', () => {
      localStorage.setItem(tourKey, 'true');
      activeTourRef.current = null;
    });
    tour.on('cancel', () => {
      localStorage.setItem(tourKey, 'true');
      activeTourRef.current = null;
    });
    
    tour.start();
  }, [pathname]);

  useEffect(() => {
    setIsBubbleVisible(true);
    const bubbleTimer = setTimeout(() => setShowBubble(true), 1000);
    const fadeTimer = setTimeout(() => setShowBubble(false), 7000);
    const visibilityTimer = setTimeout(() => setIsBubbleVisible(false), 8000);

    // Cancel any ongoing tour when the path changes
    if (activeTourRef.current && activeTourRef.current.isActive()) {
      activeTourRef.current.cancel();
    }

    // Retry starting the tour until elements are found or a timeout is reached
    const maxRetries = 10;
    let retryCount = 0;
    const retryInterval = setInterval(() => {
        if (retryCount >= maxRetries) {
            clearInterval(retryInterval);
            return;
        }
        
        const matchingPath = Object.keys(tourData)
            .filter(path => pathname.startsWith(path))
            .sort((a, b) => b.length - a.length)[0];
        const tourSteps = tourData[matchingPath];
        
        if (tourSteps) {
            const allElementsExist = tourSteps.every(step => !!(step.attachTo?.element && document.querySelector(step.attachTo.element)));
            if (allElementsExist) {
                startTour(true);
                clearInterval(retryInterval);
            }
        }
        
        retryCount++;
    }, 500);

    return () => {
      clearTimeout(bubbleTimer);
      clearTimeout(fadeTimer);
      clearTimeout(visibilityTimer);
      clearInterval(retryInterval);
      if (activeTourRef.current && activeTourRef.current.isActive()) {
        activeTourRef.current.cancel();
      }
    };
  }, [pathname, startTour]);

  const handleManualStart = () => {
    const maxRetries = 10;
    let retryCount = 0;
    const retryInterval = setInterval(() => {
       if (retryCount >= maxRetries) {
            clearInterval(retryInterval);
            alert("Help guide could not be loaded for this page. Some elements may not be ready.");
            return;
        }

        const matchingPath = Object.keys(tourData)
            .filter(path => pathname.startsWith(path))
            .sort((a, b) => b.length - a.length)[0];
        const tourSteps = tourData[matchingPath];
        
        if (tourSteps) {
             const allElementsExist = tourSteps.every(step => !!(step.attachTo?.element && document.querySelector(step.attachTo.element)));
            if (allElementsExist) {
                startTour(false);
                clearInterval(retryInterval);
            }
        } else {
             clearInterval(retryInterval); // No tour for this path
        }
        retryCount++;
    }, 200);
  }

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
        onClick={handleManualStart}
        aria-label="Start interactive tour"
      >
        <HelpCircle className="h-7 w-7 text-primary" />
      </Button>
    </div>
  );
}

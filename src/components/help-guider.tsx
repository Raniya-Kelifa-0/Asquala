
"use client";

import { useEffect, useContext } from "react";
import { usePathname } from "next/navigation";
import Shepherd from "shepherd.js";
import { tourData } from "@/lib/tour-data";

export function HelpGuider() {
  const pathname = usePathname();

  useEffect(() => {
    // Find the most specific tour for the current path
    const matchingPath = Object.keys(tourData)
      .filter(path => pathname.startsWith(path))
      .sort((a, b) => b.length - a.length)[0];

    const tourSteps = tourData[matchingPath];
    
    // Check if a tour exists and if it has already been shown
    const tourKey = `tour-seen-${matchingPath}`;
    const hasTourBeenSeen = localStorage.getItem(tourKey);

    if (!tourSteps || hasTourBeenSeen) {
      return;
    }

    const tour = new Shepherd.Tour({
      useModalOverlay: true,
      defaultStepOptions: {
        cancelIcon: {
          enabled: true,
        },
        classes: 'shadow-md bg-popover',
        scrollTo: { behavior: 'smooth', block: 'center' }
      },
    });

    tour.addSteps(tourSteps);

    tour.on('complete', () => {
      localStorage.setItem(tourKey, 'true');
    });
    tour.on('cancel', () => {
      localStorage.setItem(tourKey, 'true');
    });

    // Start the tour after a short delay to ensure the page is fully rendered
    const timeoutId = setTimeout(() => {
        // Check if all elements for the tour are present on the page
        const allElementsExist = tourSteps.every(step => document.querySelector(step.attachTo.element));
        if (allElementsExist) {
            tour.start();
        } else {
            console.warn("Shepherd tour could not start because some elements were not found.");
        }
    }, 500);

    return () => {
      clearTimeout(timeoutId);
      if (tour.isActive()) {
        tour.complete();
      }
    };
  }, [pathname]);

  return null; // This component does not render anything itself
}

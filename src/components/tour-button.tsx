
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

    // Find the tour steps that best match the current URL path
    const matchingPath = Object.keys(tourData)
      .filter(path => {
        // Use a regex to match dynamic paths like /dashboard/courses/[courseId]
        const regex = new RegExp(`^${path.replace(/\[.*?\]/g, '[^/]+')}$`);
        return regex.test(pathname);
      })
      .sort((a, b) => b.length - a.length)[0];
      
    let tourSteps = tourData[matchingPath];

    if (!tourSteps) {
      alert("Sorry, there's no guided tour available for this page.");
      return;
    }

    // Dynamic step generation for course details page
    if (matchingPath === "/dashboard/courses/[courseId]") {
      const dynamicSteps = [];
      const baseStep = tourSteps.find(s => s.id === 'course-detail-header');
      const contentStep = tourSteps.find(s => s.id === 'course-detail-content');
      const textbookStep = tourSteps.find(s => s.id === 'course-detail-textbook');
      const examsStep = tourSteps.find(s => s.id === 'course-detail-exams');

      if (baseStep && document.querySelector(baseStep.attachTo.element)) {
        dynamicSteps.push(baseStep);
      }
      if (contentStep && document.querySelector(contentStep.attachTo.element)) {
        dynamicSteps.push(contentStep);
      }
      if (textbookStep && document.querySelector(textbookStep.attachTo.element)) {
        dynamicSteps.push(textbookStep);
      }
      if (examsStep && document.querySelector(examsStep.attachTo.element)) {
        dynamicSteps.push(examsStep);
      }
      tourSteps = dynamicSteps;
    }

    const allElementsExist = tourSteps.every(step => {
        if (!step.attachTo?.element) return true; // Steps without elements are always "valid"
        const element = typeof step.attachTo.element === 'string' 
            ? document.querySelector(step.attachTo.element)
            : step.attachTo.element;
        return !!element;
    });

    if (!tourSteps.length || !allElementsExist) {
        alert("Help guide could not be loaded. Some elements on the page may still be loading or no tour is available for this specific view. Please try again in a moment.");
        return;
    }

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

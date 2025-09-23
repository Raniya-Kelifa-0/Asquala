
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff } from 'lucide-react';

interface ProtectedTextProps {
  text: string | null | undefined;
}

export function ProtectedText({ text }: ProtectedTextProps) {
  const [isVisible, setIsVisible] = useState(false);

  if (!text) {
    return <span className="text-muted-foreground">N/A</span>;
  }

  if (isVisible) {
    return (
      <div className="flex items-center gap-2">
        <span>{text}</span>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsVisible(false)}>
          <EyeOff className="h-4 w-4" />
          <span className="sr-only">Hide text</span>
        </Button>
      </div>
    );
  }

  return (
    <Button variant="outline" size="sm" onClick={() => setIsVisible(true)}>
      <Eye className="mr-2 h-4 w-4" />
      Show Phone
    </Button>
  );
}

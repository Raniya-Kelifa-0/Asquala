
'use client';

import { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { schoolName } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download } from 'lucide-react';
import type { Schedule, Grade } from '@/lib/schedule-data';
import Image from 'next/image';

interface ScheduleViewProps {
  schedule: Schedule;
  grade: Grade;
}

export function ScheduleView({ schedule, grade }: ScheduleViewProps) {
  const scheduleRef = useRef<HTMLDivElement>(null);

  const handleDownloadPdf = async () => {
    const input = scheduleRef.current;
    if (!input) return;

    // Use html2canvas to render the component to a canvas
    const canvas = await html2canvas(input, {
      scale: 2, // Higher scale for better quality
      backgroundColor: null, // Use the actual background
    });

    const imgData = canvas.toDataURL('image/png');
    
    // Create a new PDF document
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = imgWidth / imgHeight;
    
    let finalImgWidth = pdfWidth;
    let finalImgHeight = pdfWidth / ratio;

    if (finalImgHeight > pdfHeight) {
        finalImgHeight = pdfHeight;
        finalImgWidth = pdfHeight * ratio;
    }

    const x = (pdfWidth - finalImgWidth) / 2;
    const y = (pdfHeight - finalImgHeight) / 2;
    
    pdf.addImage(imgData, 'PNG', x, y, finalImgWidth, finalImgHeight);
    pdf.save(`school-schedule-${grade.replace(' ', '-')}.pdf`);
  };

  const days = Object.keys(schedule);
  const timeSlots = Array.from(new Set(Object.values(schedule).flatMap(day => Object.keys(day))));

  return (
    <div>
        <div className="flex justify-end mb-4">
            <Button onClick={handleDownloadPdf}>
                <Download className="mr-2 h-4 w-4" />
                Download as PDF
            </Button>
        </div>
      <Card>
        <div ref={scheduleRef}>
            <CardContent className="p-8 bg-card">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b mb-6">
                    <div className="flex items-center gap-4">
                        <Image src="/asq.png" alt="School Logo" width={50} height={50} data-ai-hint="logo" />
                        <div>
                            <h2 className="text-2xl font-bold font-headline text-primary">{schoolName}</h2>
                            <p className="text-muted-foreground">Weekly Class Schedule</p>
                        </div>
                    </div>
                    <div className="text-center sm:text-right">
                        <p className="text-lg font-semibold">{grade}</p>
                    </div>
                </div>
            
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead className="w-[120px]">Time</TableHead>
                    {days.map((day) => (
                    <TableHead key={day} className="text-center">{day}</TableHead>
                    ))}
                </TableRow>
                </TableHeader>
                <TableBody>
                {timeSlots.map((time) => (
                    <TableRow key={time}>
                    <TableCell className="font-medium text-muted-foreground">{time}</TableCell>
                    {days.map((day) => {
                        const activity = schedule[day as keyof Schedule][time];
                        const isBreak = activity && ['Break', 'Lunch'].includes(activity);
                        return (
                        <TableCell key={`${day}-${time}`} className="text-center">
                            {activity ? (
                                <div className={`p-2 rounded-md ${isBreak ? 'bg-secondary' : 'bg-primary/10'}`}>
                                    <p className={`font-semibold ${isBreak ? 'text-secondary-foreground' : 'text-primary'}`}>{activity}</p>
                                </div>
                            ) : (
                            <span className="text-muted-foreground/50">-</span>
                            )}
                        </TableCell>
                        );
                    })}
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            </CardContent>
        </div>
      </Card>
    </div>
  );
}

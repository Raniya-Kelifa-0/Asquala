
'use client';

import { useState } from 'react';
import { ScheduleView } from '@/components/schedule-view';
import { weeklyScheduleData, type Schedule, type Grade, type TimeSlot } from '@/lib/schedule-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function SchedulePage() {
  const [selectedGrade, setSelectedGrade] = useState<Grade>('Grade 9');

  const gradeOptions: Grade[] = Object.keys(weeklyScheduleData) as Grade[];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Weekly School Schedule</h1>
          <p className="text-muted-foreground">
            View the master class schedule for the selected grade level.
          </p>
        </div>
        <div className="w-full md:w-auto">
            <Select value={selectedGrade} onValueChange={(value: Grade) => setSelectedGrade(value)}>
                <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue placeholder="Select a grade" />
                </SelectTrigger>
                <SelectContent>
                    {gradeOptions.map(grade => (
                        <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </div>

      <ScheduleView 
        schedule={weeklyScheduleData[selectedGrade]} 
        grade={selectedGrade} 
      />

    </div>
  );
}


'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  toEthiopian,
  toGregorian,
  ET_MONTHS,
  GREGORIAN_MONTHS,
} from '@/lib/ethiopian-calendar-converter';
import { ArrowRightLeft } from 'lucide-react';
import { format } from 'date-fns';

export default function DateConverterPage() {
  // State for Gregorian to Ethiopian conversion
  const [gregorianDate, setGregorianDate] = useState(new Date());
  const [ethiopianResult, setEthiopianResult] = useState('');

  // State for Ethiopian to Gregorian conversion
  const [etYear, setEtYear] = useState(new Date().getFullYear() - 8);
  const [etMonth, setEtMonth] = useState(1);
  const [etDay, setEtDay] = useState(1);
  const [gregorianResult, setGregorianResult] = useState('');

  const handleGregorianToEthiopian = () => {
    try {
      const etDate = toEthiopian(gregorianDate);
      setEthiopianResult(
        `${ET_MONTHS[etDate.month - 1]} ${etDate.day}, ${etDate.year}`
      );
    } catch (error) {
      setEthiopianResult('Invalid Gregorian date.');
    }
  };

  const handleEthiopianToGregorian = () => {
    try {
      const gregDate = toGregorian(etYear, etMonth, etDay);
      setGregorianResult(format(gregDate, 'MMMM d, yyyy'));
    } catch (error) {
      setGregorianResult('Invalid Ethiopian date.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Date Converter</h1>
        <p className="text-muted-foreground">
          Convert dates between Gregorian and Ethiopian calendars.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Gregorian to Ethiopian */}
        <Card>
          <CardHeader>
            <CardTitle>Gregorian to Ethiopian</CardTitle>
            <CardDescription>
              Select a Gregorian date to convert.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="gregorian-date">Gregorian Date</Label>
              <Input
                id="gregorian-date"
                type="date"
                value={format(gregorianDate, 'yyyy-MM-dd')}
                onChange={(e) => setGregorianDate(new Date(e.target.value))}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col items-start gap-4">
            <Button onClick={handleGregorianToEthiopian}>
              <ArrowRightLeft className="mr-2 h-4 w-4" /> Convert
            </Button>
            {ethiopianResult && (
              <div className="w-full p-4 bg-muted rounded-lg text-center">
                <p className="text-sm text-muted-foreground">Ethiopian Date</p>
                <p className="text-xl font-bold">{ethiopianResult}</p>
              </div>
            )}
          </CardFooter>
        </Card>

        {/* Ethiopian to Gregorian */}
        <Card>
          <CardHeader>
            <CardTitle>Ethiopian to Gregorian</CardTitle>
            <CardDescription>
              Enter an Ethiopian date to convert.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="et-day">Day</Label>
                <Input
                  id="et-day"
                  type="number"
                  min="1"
                  max="30"
                  value={etDay}
                  onChange={(e) => setEtDay(parseInt(e.target.value, 10))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="et-month">Month</Label>
                <Select
                  value={String(etMonth)}
                  onValueChange={(val) => setEtMonth(parseInt(val, 10))}
                >
                  <SelectTrigger id="et-month">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ET_MONTHS.map((month, index) => (
                      <SelectItem key={month} value={String(index + 1)}>
                        {month}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="et-year">Year</Label>
                <Input
                  id="et-year"
                  type="number"
                  value={etYear}
                  onChange={(e) => setEtYear(parseInt(e.target.value, 10))}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col items-start gap-4">
            <Button onClick={handleEthiopianToGregorian}>
              <ArrowRightLeft className="mr-2 h-4 w-4" /> Convert
            </Button>
            {gregorianResult && (
              <div className="w-full p-4 bg-muted rounded-lg text-center">
                <p className="text-sm text-muted-foreground">Gregorian Date</p>
                <p className="text-xl font-bold">{gregorianResult}</p>
              </div>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

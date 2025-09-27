// src/lib/ethiopian-calendar-converter.ts

export const ET_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tirr', 'Yekatit', 
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

export const GREGORIAN_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function isEthiopianLeapYear(year: number): boolean {
    return (year + 1) % 4 === 0;
}

export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month === 13) {
        return isEthiopianLeapYear(year) ? 6 : 5;
    }
    return 30;
}

export function toEthiopian(date: Date): { year: number, month: number, day: number } {
    const gregYear = date.getFullYear();
    const isLeap = (gregYear % 4 === 0 && gregYear % 100 !== 0) || (gregYear % 400 === 0);
    
    let ethiopianYear = gregYear - 8;
    
    // Determine the Ethiopian New Year's day in Gregorian calendar
    let newYearDay = 11;
    if (isEthiopianLeapYear(ethiopianYear)) {
      newYearDay = 12;
    }
    
    const startOfEthiopianYearInGregorian = new Date(gregYear, 8, newYearDay);
    
    if (date < startOfEthiopianYearInGregorian) {
       ethiopianYear = gregYear - 8;
       newYearDay = isEthiopianLeapYear(ethiopianYear) ? 12: 11;
    } else {
       ethiopianYear = gregYear - 7;
       newYearDay = isEthiopianLeapYear(ethiopianYear) ? 12: 11;
    }
    
    const startOfCurrentEthiopianYear = new Date(ethiopianYear + 7, 8, newYearDay);
    const daysIntoYear = Math.floor((date.getTime() - startOfCurrentEthiopianYear.getTime()) / 86400000);

    const ethiopianMonth = Math.floor(daysIntoYear / 30) + 1;
    const ethiopianDay = (daysIntoYear % 30) + 1;

    if (ethiopianMonth > 13 || (ethiopianMonth === 13 && ethiopianDay > getDaysInEthiopianMonth(ethiopianYear, 13)) ){
        // This handles cases where the calculation might slightly overshoot into the next year.
        return { year: ethiopianYear + 1, month: 1, day: 1};
    }
    
    return { year: ethiopianYear, month: ethiopianMonth, day: ethiopianDay };
}

export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    const isLeap = isEthiopianLeapYear(etYear);
    const newYearDayInGregorian = isLeap ? 12 : 11;

    let gregYear = etYear + 7;
    // Adjust Gregorian year based on month
    if (etMonth >= 1 && etMonth <= 4) {
      gregYear = etYear + 8;
    } else {
      gregYear = etYear + 7;
    }

    const daysInEthiopianMonths = (etMonth - 1) * 30 + etDay -1;

    const gregorianDate = new Date(gregYear, 8, newYearDayInGregorian); 
    gregorianDate.setDate(gregorianDate.getDate() + daysInEthiopianMonths);
    
    // Create a UTC date to avoid timezone issues
    return new Date(Date.UTC(gregorianDate.getFullYear(), gregorianDate.getMonth(), gregorianDate.getDate()));
}

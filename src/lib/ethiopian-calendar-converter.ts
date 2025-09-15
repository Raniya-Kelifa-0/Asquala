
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

const GREGORIAN_EPOCH = 1724220.5;
const ETHIOPIAN_EPOCH = 2796;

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
    const dayOfYear = Math.floor((date.getTime() - new Date(gregYear, 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    let ethiopianYear = gregYear - 8;
    let newYearDay = 11;
    if (isEthiopianLeapYear(ethiopianYear + 1)) {
        newYearDay = 12;
    }

    if (dayOfYear < newYearDay + 265) {
        ethiopianYear = gregYear - 8;
    } else {
        ethiopianYear = gregYear - 7;
    }

    const startDayOfYear = isEthiopianLeapYear(ethiopianYear) ? 254 : 253;
    
    let daysSinceNewYear = dayOfYear - startDayOfYear;
    if (daysSinceNewYear < 0) {
        daysSinceNewYear += isLeap ? 366 : 365;
    }

    const ethiopianMonth = Math.floor(daysSinceNewYear / 30) + 1;
    const ethiopianDay = (daysSinceNewYear % 30) + 1;

    return { year: ethiopianYear, month: ethiopianMonth, day: ethiopianDay };
}

export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    const isLeap = isEthiopianLeapYear(etYear);
    const newYearDayInGregorian = isLeap ? 12 : 11;

    let gregYear = etYear + 7;
    if (etMonth < 5) {
      gregYear = etYear + 7;
    } else {
      gregYear = etYear + 8;
    }

    const daysInEthiopianMonths = (etMonth - 1) * 30 + etDay -1;

    const gregorianDate = new Date(gregYear, 8, newYearDayInGregorian); 
    gregorianDate.setDate(gregorianDate.getDate() + daysInEthiopianMonths);

    return gregorianDate;
}

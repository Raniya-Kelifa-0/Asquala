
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

// Constants for conversion calculations
const ETHIOPIAN_EPOCH = 2796; // JDN of Meskerem 1, 1 E.C.
const GREGORIAN_EPOCH = 1721425.5; // JDN of January 1, 1 A.D.

export function isEthiopianLeapYear(year: number): boolean {
    return (year + 1) % 4 === 0;
}

function ethiopianToJDN(year: number, month: number, day: number): number {
    return (ETHIOPIAN_EPOCH - 1) + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day;
}

function jdnToGregorian(jdn: number): { year: number, month: number, day: number } {
    const r = jdn + 68569;
    const n = Math.floor(4 * r / 146097);
    let l = r - Math.floor((146097 * n + 3) / 4);
    const i = Math.floor(4000 * (l + 1) / 1461001);
    l = l - Math.floor(1461 * i / 4) + 31;
    const j = Math.floor(80 * l / 2447);
    const day = l - Math.floor(2447 * j / 80);
    l = Math.floor(j / 11);
    const month = j + 2 - 12 * l;
    const year = 100 * (n - 49) + i + l;
    return { year, month, day };
}

function gregorianToJDN(year: number, month: number, day: number): number {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const r = (jdn - ETHIOPIAN_EPOCH) % 1461;
    const n = Math.floor(r / 365);
    let year = 4 * Math.floor((jdn - ETHIOPIAN_EPOCH) / 1461) + n;
    if (n === 4 || n === 0) {
      year = 4 * Math.floor((jdn - ETHIOPIAN_EPOCH) / 1461) + 3;
    }

    const dayOfYear = jdn - ethiopianToJDN(year, 1, 1);
    const month = Math.floor(dayOfYear / 30) + 1;
    const day = (dayOfYear % 30) + 1;
    return { year, month, day };
}


export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month === 13) {
        return isEthiopianLeapYear(year) ? 6 : 5;
    }
    return 30;
}

export function toEthiopian(date: Date): { year: number, month: number, day: number } {
    const jdn = gregorianToJDN(date.getFullYear(), date.getMonth() + 1, date.getDate());
    return jdnToEthiopian(jdn);
}

export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    const jdn = ethiopianToJDN(etYear, etMonth, etDay);
    const { year, month, day } = jdnToGregorian(jdn);
    // Use UTC to avoid timezone shifts
    return new Date(Date.UTC(year, month - 1, day));
}

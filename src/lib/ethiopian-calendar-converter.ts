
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

// Constants for conversion calculations, based on standard algorithms.
const ETHIOPIAN_EPOCH_JDN = 1724220.5; // JDN for Meskerem 1, 1 A.D. (Ethiopian) which is different from year 1 E.C.
const GREGORIAN_EPOCH_JDN = 1721425.5; // JDN for Jan 1, 1 A.D. (Gregorian)

function gregorianToJDN(year: number, month: number, day: number): number {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const r = (jdn - ETHIOPIAN_EPOCH_JDN) % 1461;
    const n = Math.floor(r / 365.25);
    const year = 4 * Math.floor((jdn - ETHIOPIAN_EPOCH_JDN) / 1461) + n;
    const dayOfYear = jdn - (ETHIOPIAN_EPOCH_JDN + (year - 1) * 365 + Math.floor(year / 4));
    const month = Math.floor(dayOfYear / 30) + 1;
    const day = (dayOfYear % 30) + 1;
    return { year, month, day };
}

function ethiopianToJDN(year: number, month: number, day: number): number {
    return ETHIOPIAN_EPOCH_JDN + (year - 1) * 365 + Math.floor(year / 4) + (month - 1) * 30 + day - 1;
}

function jdnToGregorian(jdn: number): { year: number, month: number, day: number } {
    let f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
    let e = 4 * f + 3;
    let g = Math.floor((e % 1461) / 4);
    let h = 5 * g + 2;
    const day = Math.floor((h % 153) / 5) + 1;
    const month = ((Math.floor(h / 153) + 2) % 12) + 1;
    const year = Math.floor(e / 1461) - 4716 + Math.floor((14 - month) / 12);
    return { year, month, day };
}

export function isEthiopianLeapYear(year: number): boolean {
    return (year % 4) === 3;
}

export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month === 13) {
        return isEthiopianLeapYear(year) ? 6 : 5;
    }
    return 30;
}

export function toEthiopian(date: Date): { year: number, month: number, day: number } {
    // Use UTC date parts to avoid timezone-related errors in conversion.
    const jdn = gregorianToJDN(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
    return jdnToEthiopian(jdn);
}

export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    const jdn = ethiopianToJDN(etYear, etMonth, etDay);
    const { year, month, day } = jdnToGregorian(jdn);
    // Return date in UTC to maintain consistency
    return new Date(Date.UTC(year, month - 1, day));
}

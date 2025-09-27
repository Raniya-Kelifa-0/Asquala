// src/lib/ethiopian-calendar-converter.ts

export const ET_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tirr', 'Yekatit', 
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

export const GREGORIAN_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Constants for conversion
const JDN_OFFSET = 1723856; // Julian Day Number for Ethiopian epoch start (0001-01-01 ET)

/**
 * Checks if a given Gregorian year is a leap year.
 */
function isGregorianLeap(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Converts a Gregorian date (UTC) to Julian Day Number (JDN).
 * JDN is the integer assigned to a whole solar day in the Julian day count.
 */
function gregorianToJDN(year: number, month: number, day: number): number {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    const jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    return jdn;
}

/**
 * Converts a Julian Day Number (JDN) to an Ethiopian date.
 */
function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const n = 4 * (jdn - JDN_OFFSET) + 3;
    const year = Math.floor(n / 1461);
    const dayOfYear = Math.floor((n % 1461) / 4);

    const month = Math.floor(dayOfYear / 30) + 1;
    const day = (dayOfYear % 30) + 1;

    return { year, month, day };
}

/**
 * Converts an Ethiopian date to Julian Day Number (JDN).
 */
function ethiopianToJDN(year: number, month: number, day: number): number {
    const jdn = JDN_OFFSET + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day;
    return jdn;
}

/**
 * Converts a Julian Day Number (JDN) to a Gregorian date.
 */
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

/**
 * Public function to convert a Gregorian Date object to an Ethiopian date.
 * It uses UTC values from the Date object to ensure consistency.
 */
export function toEthiopian(date: Date): { year: number, month: number, day: number } {
    if (!date || isNaN(date.getTime())) {
        throw new Error("Invalid Date object provided");
    }
    const jdn = gregorianToJDN(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
    return jdnToEthiopian(jdn);
}

/**
 * Public function to convert an Ethiopian date to a Gregorian Date object (UTC).
 */
export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    if (etDay > getDaysInEthiopianMonth(etYear, etMonth) || etDay < 1) {
        throw new Error("Invalid Ethiopian day for the given month and year");
    }
    const jdn = ethiopianToJDN(etYear, etMonth, etDay);
    const { year, month, day } = jdnToGregorian(jdn);
    return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Returns the number of days in a given Ethiopian month and year.
 */
export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month < 1 || month > 13) {
        throw new Error("Invalid Ethiopian month");
    }
    if (month === 13) {
        // The Ethiopian leap year follows the Julian rule.
        // It's a leap year if the Ethiopian year is divisible by 4.
        return (year + 1) % 4 === 0 ? 6 : 5;
    }
    return 30;
}

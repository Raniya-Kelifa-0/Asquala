
// src/lib/ethiopian-calendar-converter.ts

export const ET_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tirr', 'Yekatit', 
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

export const GREGORIAN_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Constants for conversion based on a known algorithm
const JDN_OFFSET = 1723856; // Julian Day Number for 0001-01-01 ET (epoch)

/**
 * Checks if a given Gregorian year is a leap year.
 */
function isGregorianLeap(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Converts a Gregorian date to Julian Day Number (JDN).
 * JDN is a continuous count of days since the beginning of the Julian period.
 */
function gregorianToJDN(year: number, month: number, day: number): number {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

/**
 * Converts a Julian Day Number (JDN) to an Ethiopian date.
 */
function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const r = (jdn - JDN_OFFSET) % 1461;
    const n = (Math.floor(r / 365) * 365) + (Math.floor(r % 365 / 30) * 30) + (r % 30);
    const year = 4 * Math.floor((jdn - JDN_OFFSET) / 1461) + Math.floor(r / 365) - Math.floor(n / 1461);
    const month = Math.floor(r % 365 / 30) + 1;
    const day = (r % 30) + 1;

    return { year: year + 1, month, day };
}

/**
 * Converts an Ethiopian date to Julian Day Number (JDN).
 */
function ethiopianToJDN(year: number, month: number, day: number): number {
    return JDN_OFFSET + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day - 1;
}

/**
 * Converts a Julian Day Number (JDN) to a Gregorian date.
 */
function jdnToGregorian(jdn: number): { year: number, month: number, day: number } {
    let j = jdn + 32044;
    let g = Math.floor(j / 146097);
    let dg = j % 146097;
    let c = Math.floor((Math.floor(dg / 36524) + 1) * 3 / 4);
    let dc = dg - c * 36524;
    let b = Math.floor(dc / 1461);
    let db = dc % 1461;
    let a = Math.floor((Math.floor(db / 365) + 1) * 3 / 4);
    let da = db - a * 365;
    let y = g * 400 + c * 100 + b * 4 + a;
    let m = Math.floor((da * 5 + 308) / 153) - 2;
    let d = da - Math.floor((m + 4) * 153 / 5) + 122;
    
    const year = y - 4800 + Math.floor((m + 2) / 12);
    const month = ((m + 2) % 12) + 1;
    const day = d + 1;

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
        // Ethiopian leap year is when the year number divided by 4 has a remainder of 3.
        return year % 4 === 3 ? 6 : 5;
    }
    return 30;
}

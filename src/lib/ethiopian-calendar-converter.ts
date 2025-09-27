
// src/lib/ethiopian-calendar-converter.ts

export const ET_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tirr', 'Yekatit', 
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

export const GREGORIAN_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Julian Day Number (JDN) calculation constants
const JD_EPOCH_OFFSET_AMETE_ALEM = -285019; // Pre-calculated offset for Ethiopian calendar's Amete Alem epoch
const JD_EPOCH_OFFSET_AMETE_MIHRET = 1724220; // Offset for the modern Ethiopian calendar (A.M.)

/**
 * Checks if a given year is a leap year in the Ethiopian calendar.
 * @param year The Ethiopian year.
 * @returns True if it's a leap year, false otherwise.
 */
function isEthiopianLeapYear(year: number): boolean {
    return (year + 1) % 4 === 0;
}

/**
 * Converts a Gregorian date to its Julian Day Number (JDN).
 * JDN is the integer number of days that have elapsed since noon Universal Time on January 1, 4713 BC.
 * @param year Gregorian year.
 * @param month Gregorian month (1-12).
 * @param day Gregorian day.
 * @returns The Julian Day Number as an integer.
 */
function gregorianToJDN(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

/**
 * Converts a Julian Day Number (JDN) to a Gregorian date.
 * @param jdn The Julian Day Number.
 * @returns An object with the Gregorian year, month, and day.
 */
function jdnToGregorian(jdn: number): { year: number, month: number, day: number } {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  
  return { year, month, day };
}

/**
 * Converts an Ethiopian date to its Julian Day Number (JDN).
 * @param year Ethiopian year.
 * @param month Ethiopian month (1-13).
 * @param day Ethiopian day.
 * @returns The Julian Day Number as an integer.
 */
function ethiopianToJDN(year: number, month: number, day: number): number {
    return JD_EPOCH_OFFSET_AMETE_MIHRET + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day;
}

/**
 * Converts a Julian Day Number (JDN) to an Ethiopian date.
 * @param jdn The Julian Day Number.
 * @returns An object with the Ethiopian year, month, and day.
 */
function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const r = (jdn - JD_EPOCH_OFFSET_AMETE_MIHRET) % 1461;
    const n = Math.floor(r / 365) * 365 + Math.floor(r / 1460);
    
    const year = 4 * Math.floor((jdn - JD_EPOCH_OFFSET_AMETE_MIHRET) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
    const month = Math.floor((jdn - JD_EPOCH_OFFSET_AMETE_MIHRET - n) / 30) + 1;
    const day = jdn - JD_EPOCH_OFFSET_AMETE_MIHRET - n - 30 * (month - 1) + 1;

    return { year, month, day };
}

/**
 * Converts a Gregorian Date object to its Ethiopian calendar equivalent.
 * @param date The Gregorian Date object.
 * @returns An object containing the Ethiopian year, month, and day.
 */
export function toEthiopian(date: Date): { year: number, month: number, day: number } {
    const jdn = gregorianToJDN(date.getFullYear(), date.getMonth() + 1, date.getDate());
    return jdnToEthiopian(jdn);
}

/**
 * Converts an Ethiopian date to its Gregorian calendar equivalent.
 * @param etYear The Ethiopian year.
 * @param etMonth The Ethiopian month (1-13).
 * @param etDay The Ethiopian day.
 * @returns A Gregorian Date object set to UTC.
 */
export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    const jdn = ethiopianToJDN(etYear, etMonth, etDay);
    const { year, month, day } = jdnToGregorian(jdn);
    return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Returns the number of days in a given Ethiopian month and year.
 * @param year The Ethiopian year.
 * @param month The Ethiopian month (1-13).
 * @returns The number of days in the month (30, 5, or 6).
 */
export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month === 13) {
        return isEthiopianLeapYear(year) ? 6 : 5;
    }
    return 30;
}

// src/lib/ethiopian-calendar-converter.ts

export const ET_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tirr', 'Yekatit', 
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

export const GREGORIAN_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Constants for conversion logic based on established algorithms.
const GREGORIAN_EPOCH = 1721425.5;
const ETHIOPIAN_EPOCH = 1723856.5;

function isGregorianLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

function gregorianToJDN(year: number, month: number, day: number): number {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    const jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    return jdn;
}

function jdnToGregorian(jdn: number): { year: number, month: number, day: number } {
    let f = jdn + 1401 + (((4 * jdn + 274277) / 146097) * 3) / 4 - 38;
    let e = 4 * f + 3;
    let g = (e % 1461) / 4;
    let h = 5 * g + 2;
    const day = ((h % 153) / 5) + 1;
    const month = ((h / 153 + 2) % 12) + 1;
    const year = e / 1461 - 4716 + (12 + 2 - month) / 12;

    return { year, month, day };
}


function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const r = (jdn - ETHIOPIAN_EPOCH) % 1461;
    const n = (r % 365) + 365 * Math.floor(r / 1460);

    const year = 4 * Math.floor((jdn - ETHIOPIAN_EPOCH) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
    const month = Math.floor(n / 30) + 1;
    const day = (n % 30) + 1;

    return { year, month, day };
}

function ethiopianToJDN(year: number, month: number, day: number): number {
    const jdn = (ETHIOPIAN_EPOCH - 1) + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day;
    return jdn;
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
    const isLeap = (year + 1) % 4 === 0;
    return isLeap ? 6 : 5;
  }
  return 30;
}

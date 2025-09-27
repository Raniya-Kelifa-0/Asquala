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

function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const year = Math.floor(4 * (jdn - ETHIOPIAN_EPOCH) / 1461);
    const month = Math.floor(((jdn - ETHIOPIAN_EPOCH) % 365.25) / 30) + 1;
    const day = Math.floor((((jdn - ETHIOPIAN_EPOCH) % 365.25) % 30)) + 1;
    return { year, month, day };
}

function ethiopianToJDN(year: number, month: number, day: number): number {
    const jdn = ETHIOPIAN_EPOCH + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day - 1;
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
  
  // The year offset calculation for the Ethiopian calendar
  const etYear = Math.floor((jdn - ETHIOPIAN_EPOCH) / 365.25) + 1;
  const yearBeginningJDN = ethiopianToJDN(etYear, 1, 1);
  const dayOfYear = jdn - yearBeginningJDN + 1;
  
  const etMonth = Math.ceil(dayOfYear / 30);
  const etDay = (dayOfYear % 30) === 0 ? 30 : (dayOfYear % 30);
  
  return { year: etYear, month: etMonth, day: etDay };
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
    // Ethiopian leap year happens when the Gregorian year it starts in is a leap year.
    // The Ethiopian year N starts in Gregorian year N+7.
    // So, if (N+7)+1 is a Gregorian leap year, then N is an Ethiopian leap year.
    // This is equivalent to year % 4 == 3.
    const isLeap = (year + 1) % 4 === 0;
    return isLeap ? 6 : 5;
  }
  return 30;
}
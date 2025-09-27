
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
const JD_EPOCH_OFFSET_AMETE_MIHRET = 1724220;

function isEthiopianLeapYear(year: number): boolean {
    return year % 4 === 3;
}

function gregorianToJDN(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToGregorian(jdn: number): { year: number, month: number, day: number } {
  const f = jdn + 1401 + Math.floor((Math.floor((4 * jdn + 274277) / 146097) * 3) / 4) - 38;
  const e = 4 * f + 3;
  const g = Math.floor((e % 1461) / 4);
  const h = 5 * g + 2;
  const day = Math.floor((h % 153) / 5) + 1;
  const month = ((Math.floor(h / 153) + 2) % 12) + 1;
  const year = Math.floor(e / 1461) - 4716 + Math.floor((14 - month) / 12);
  return { year, month, day };
}

function ethiopianToJDN(year: number, month: number, day: number): number {
  return JD_EPOCH_OFFSET_AMETE_MIHRET -1 + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day;
}

function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const n = jdn - (JD_EPOCH_OFFSET_AMETE_MIHRET - 1);
    const year = Math.floor((n - 1) / 365.25) + 1;
    const yearDay = n - (365 * (year - 1) + Math.floor(year / 4));
    const month = Math.floor(yearDay / 30) + 1;
    const day = yearDay % 30;
    
    // The modulo will give 0 for the 30th day, so we adjust.
    if (day === 0) {
      return { year, month: month - 1, day: 30 };
    }
    
    return { year, month, day };
}

export function toEthiopian(date: Date): { year: number, month: number, day: number } {
    const jdn = gregorianToJDN(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const r = (jdn - JD_EPOCH_OFFSET_AMETE_MIHRET) % 1461;
    const n = (r % 365) + 365 * Math.floor(r/1460);
    const year = 4 * Math.floor((jdn-JD_EPOCH_OFFSET_AMETE_MIHRET)/1461) + Math.floor(r/365) - Math.floor(r/1460);
    const month = Math.floor(n/30) + 1;
    const day = (n%30)+1;
    return { year, month, day};
}

export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    const jdn = ethiopianToJDN(etYear, etMonth, etDay);
    const { year, month, day } = jdnToGregorian(jdn);
    return new Date(year, month - 1, day);
}

export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month === 13) {
        return isEthiopianLeapYear(year) ? 6 : 5;
    }
    return 30;
}

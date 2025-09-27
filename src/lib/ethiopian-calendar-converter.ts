
// src/lib/ethiopian-calendar-converter.ts

export const ET_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tirr', 'Yekatit', 
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

export const GREGORIAN_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// ERA constants for JDN calculation
const JD_EPOCH_OFFSET_AMETE_ALEM = -285019; // JDN of Sunday, 29 August, 5500 B.C.
const JD_EPOCH_OFFSET_AMETE_MIHRET = 1723856; // JDN of Sunday, 29 August, 8 A.D.

function isGregorianLeap(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function gregorianToJDN(year: number, month: number, day: number): number {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToEthiopian(jdn: number): { year: number, month: number, day: number } {
    const r = (jdn - JD_EPOCH_OFFSET_AMETE_MIHRET) % 1461;
    const n = (r % 365) + 365 * Math.floor(r / 1460);
    const year = 4 * Math.floor((jdn - JD_EPOCH_OFFSET_AMETE_MIHRET) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
    const month = Math.floor(n / 30) + 1;
    const day = (n % 30) + 1;
    return { year, month, day };
}

function ethiopianToJDN(year: number, month: number, day: number): number {
    return JD_EPOCH_OFFSET_AMETE_MIHRET + (year - 1) * 365 + Math.floor(year / 4) + (month - 1) * 30 + day - 1;
}

function jdnToGregorian(jdn: number): { year: number, month: number, day: number } {
    let a = jdn + 32044;
    let b = Math.floor((4 * a + 3) / 146097);
    let c = a - Math.floor((146097 * b) / 4);
    let d = Math.floor((4 * c + 3) / 1461);
    let e = c - Math.floor((1461 * d) / 4);
    let m = Math.floor((5 * e + 2) / 153);
    const day = e - Math.floor((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * Math.floor(m / 10);
    const year = 100 * b + d - 4800 + Math.floor(m / 10);
    return { year, month, day };
}

export function toEthiopian(date: Date): { year: number, month: number, day: number } {
    const jdn = gregorianToJDN(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
    return jdnToEthiopian(jdn);
}

export function toGregorian(etYear: number, etMonth: number, etDay: number): Date {
    const jdn = ethiopianToJDN(etYear, etMonth, etDay);
    const { year, month, day } = jdnToGregorian(jdn);
    return new Date(Date.UTC(year, month - 1, day));
}

export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month === 13) {
        return (year + 1) % 4 === 0 ? 6 : 5;
    }
    return 30;
}

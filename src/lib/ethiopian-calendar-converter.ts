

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

// New, correct conversion logic
const JD_EPOCH_OFFSET_AMETE_ALEM = -285019;
const JD_EPOCH_OFFSET_AMETE_MIHRET = 1723856;

function isEthiopianLeapYear(year: number): boolean {
    return (year % 4) === 3;
}

function ethiopianToJDN(year: number, month: number, day: number) {
    const era = year > 0 ? JD_EPOCH_OFFSET_AMETE_MIHRET : JD_EPOCH_OFFSET_AMETE_ALEM;
    return (
        era +
        365 * (year - 1) +
        Math.floor(year / 4) +
        30 * (month - 1) +
        day - 1 // JDN adjustment
    );
}

function jdnToEthiopian(jdn: number) {
    const era = jdn >= JD_EPOCH_OFFSET_AMETE_MIHRET ? JD_EPOCH_OFFSET_AMETE_MIHRET : JD_EPOCH_OFFSET_AMETE_ALEM;
    const year = Math.floor((4 * (jdn - era) + 3) / 1461);
    const r = jdn - ethiopianToJDN(year, 1, 1);
    const month = Math.floor(r / 30) + 1;
    const day = (r % 30) + 1;
    return { year, month, day };
}


function gregorianToJDN(year: number, month: number, day: number) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function jdnToGregorian(jdn: number) {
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


export function getDaysInEthiopianMonth(year: number, month: number): number {
    if (month === 13) {
        return isEthiopianLeapYear(year) ? 6 : 5;
    }
    return 30;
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

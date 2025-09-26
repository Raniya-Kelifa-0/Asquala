
// A simplified collection of calendar utility functions
// In a real application, a more robust library for Ethiopian calendar conversions would be used.

export const ET_MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ታህሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ"];
export const ET_WEEKDAYS = ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ", "እሁድ"];
export const GREG_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Placeholder simplified conversion functions
export const toEthiopian = (gregorianDate: Date) => {
    let year = gregorianDate.getFullYear() - 8;
    if (gregorianDate.getMonth() < 8 || (gregorianDate.getMonth() === 8 && gregorianDate.getDate() < 11)) {
        year = gregorianDate.getFullYear() - 8;
    } else {
        year = gregorianDate.getFullYear() - 7;
    }
    return { year: year, month: (gregorianDate.getMonth() + 4) % 13 + 1, day: gregorianDate.getDate() };
};

export const toGregorian = (etYear: number, etMonth: number, etDay: number) => {
    const gregYear = etYear + 7;
    return new Date(gregYear, (etMonth + 7) % 12, etDay);
};

export const getDaysInEthiopianMonth = (year: number, month: number) => {
  if (month === 13) {
    return (year % 4 === 3) ? 6 : 5; // Ethiopian leap year rule for Pagume
  }
  return 30;
};

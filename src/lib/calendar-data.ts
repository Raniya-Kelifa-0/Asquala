
import type { Holiday } from './types';

// Data provided by the user for Ethiopian holidays in the 2018 E.C. year
const ethiopianHolidaysRaw = [
    { name: "Enkutatash (Ethiopian New Year)", amharic_name: "እንቁጣጣሽ", gregorian_date: { day: 11, month: "September", year: 2025 } },
    { name: "Meskel (Finding of the True Cross)", amharic_name: "መስቀል", gregorian_date: { day: 27, month: "September", year: 2025 } },
    { name: "Mawlid (The Prophet's Birthday)", amharic_name: "መውሊድ", gregorian_date: { day: 26, month: "August", year: 2026 } },
    { name: "Genna (Ethiopian Christmas)", amharic_name: "ገና", gregorian_date: { day: 7, month: "January", year: 2026 } },
    { name: "Timket (Epiphany)", amharic_name: "ጥምቀት", gregorian_date: { day: 19, month: "January", year: 2026 } },
    { name: "Adwa Victory Day", amharic_name: "የአድዋ ድል በዓል", gregorian_date: { day: 2, month: "March", year: 2026 } },
    { name: "Eid al-Fitr (End of Ramadan)", amharic_name: "ዒድ አል-ፈጥር", gregorian_date: { day: 20, month: "March", year: 2026 } },
    { name: "Siklet (Ethiopian Good Friday)", amharic_name: "ስቅለት", gregorian_date: { day: 10, month: "April", year: 2026 } },
    { name: "Fasika (Ethiopian Easter)", amharic_name: "ፋሲካ", gregorian_date: { day: 12, month: "April", year: 2026 } },
    { name: "International Workers' Day", amharic_name: "የዓለም የሠራተኞች ቀን", gregorian_date: { day: 1, month: "May", year: 2026 } },
    { name: "Patriots' Victory Day", amharic_name: "የአርበኞች ቀን", gregorian_date: { day: 5, month: "May", year: 2026 } },
    { name: "Eid al-Adha (Feast of Sacrifice)", amharic_name: "ዒድ አል-አድሐ", gregorian_date: { day: 26, month: "May", year: 2026 } },
    { name: "Downfall of the Derg", amharic_name: "ደርግ የወደቀበት ቀን", gregorian_date: { day: 28, month: "May", year: 2026 } }
];

// International holidays for the same period
const internationalHolidaysRaw = [
    { name: "Christmas Day", amharic_name: "Christmas Day", gregorian_date: { day: 25, month: "December", year: 2025 } },
    { name: "New Year's Day", amharic_name: "New Year's Day", gregorian_date: { day: 1, month: "January", year: 2026 } },
];

const monthNameToNumber: { [key: string]: number } = {
    "January": 0, "February": 1, "March": 2, "April": 3, "May": 4, "June": 5,
    "July": 6, "August": 7, "September": 8, "October": 9, "November": 10, "December": 11
};

const parseDate = (dateObj: { day: number, month: string, year: number }): Date => {
    // Use Date.UTC to create a date in UTC, avoiding timezone shifts.
    return new Date(Date.UTC(dateObj.year, monthNameToNumber[dateObj.month], dateObj.day));
};

export const holidays: Holiday[] = [
    ...ethiopianHolidaysRaw.map(h => ({
        name: h.name,
        amharic_name: h.amharic_name,
        date: parseDate(h.gregorian_date)
    })),
    ...internationalHolidaysRaw.map(h => ({
        name: h.name,
        amharic_name: h.amharic_name,
        date: parseDate(h.gregorian_date)
    }))
].sort((a, b) => a.date.getTime() - b.date.getTime());

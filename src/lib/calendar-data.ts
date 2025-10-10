
import type { Holiday, ScheduleEvent } from './types';

// Data provided by the user for Ethiopian holidays in the 2018 E.C. year
const ethiopianHolidaysRaw = [
    { name: "Enkutatash (Ethiopian New Year)", gregorian_date: { day: 13, month: "September", year: 2025 } },
    { name: "Meskel (Finding of the True Cross)", gregorian_date: { day: 27, month: "September", year: 2025 } },
    { name: "Mawlid (The Prophet's Birthday)", gregorian_date: { day: 26, month: "August", year: 2026 } },
    { name: "Genna (Ethiopian Christmas)", gregorian_date: { day: 7, month: "January", year: 2026 } },
    { name: "Timket (Epiphany)", gregorian_date: { day: 19, month: "January", year: 2026 } },
    { name: "Adwa Victory Day", gregorian_date: { day: 2, month: "March", year: 2026 } },
    { name: "Eid al-Fitr (End of Ramadan)", gregorian_date: { day: 20, month: "March", year: 2026 } },
    { name: "Siklet (Ethiopian Good Friday)", gregorian_date: { day: 10, month: "April", year: 2026 } },
    { name: "Fasika (Ethiopian Easter)", gregorian_date: { day: 12, month: "April", year: 2026 } },
    { name: "International Workers' Day", gregorian_date: { day: 1, month: "May", year: 2026 } },
    { name: "Patriots' Victory Day", gregorian_date: { day: 5, month: "May", year: 2026 } },
    { name: "Eid al-Adha (Feast of Sacrifice)", gregorian_date: { day: 26, month: "May", year: 2026 } },
    { name: "Downfall of the Derg", gregorian_date: { day: 28, month: "May", year: 2026 } }
];

// International holidays for the same period
const internationalHolidaysRaw = [
    { name: "Christmas Day", gregorian_date: { day: 25, month: "December", year: 2025 } },
    { name: "New Year's Day", gregorian_date: { day: 1, month: "January", year: 2026 } },
];

const monthNameToNumber: { [key: string]: number } = {
    "January": 0, "February": 1, "March": 2, "April": 3, "May": 4, "June": 5,
    "July": 6, "August": 7, "September": 8, "October": 9, "November": 10, "December": 11
};

const parseDate = (dateObj: { day: number, month: string, year: number }): Date => {
    return new Date(Date.UTC(dateObj.year, monthNameToNumber[dateObj.month], dateObj.day));
};

export const holidays: Holiday[] = [
    ...ethiopianHolidaysRaw.map(h => ({
        name: h.name,
        date: parseDate(h.gregorian_date)
    })),
    ...internationalHolidaysRaw.map(h => ({
        name: h.name,
        date: parseDate(h.gregorian_date)
    }))
].sort((a, b) => a.date.getTime() - b.date.getTime());

// Mock Academic Calendar for 2025-2026 School Year
export const academicCalendar = [
    { title: "First Day of School", date: new Date('2025-09-15T00:00:00Z'), type: 'academic' },
    { title: "Quarter 1 Mid-Term Exams", date: new Date('2025-10-20T00:00:00Z'), endDate: new Date('2025-10-24T23:59:59Z'), type: 'academic' },
    { title: "End of Quarter 1", date: new Date('2025-11-21T00:00:00Z'), type: 'academic' },
    { title: "Parent-Teacher Conferences", date: new Date('2025-11-28T00:00:00Z'), type: 'academic' },
    { title: "Start of Quarter 2", date: new Date('2025-12-01T00:00:00Z'), type: 'academic' },
    { title: "Winter Break", date: new Date('2025-12-22T00:00:00Z'), endDate: new Date('2026-01-05T23:59:59Z'), type: 'academic' },
    { title: "Quarter 2 Mid-Term Exams", date: new Date('2026-02-02T00:00:00Z'), endDate: new Date('2026-02-06T23:59:59Z'), type: 'academic' },
    { title: "End of Quarter 2 / First Semester", date: new Date('2026-03-13T00:00:00Z'), type: 'academic' },
    { title: "Spring Break", date: new Date('2026-03-16T00:00:00Z'), endDate: new Date('2026-03-20T23:59:59Z'), type: 'academic' },
    { title: "Start of Quarter 3", date: new Date('2026-03-23T00:00:00Z'), type: 'academic' },
    { title: "End of Quarter 3", date: new Date('2026-05-22T00:00:00Z'), type: 'academic' },
    { title: "Final Exams", date: new Date('2026-06-08T00:00:00Z'), endDate: new Date('2026-06-12T23:59:59Z'), type: 'academic' },
    { title: "Last Day of School", date: new Date('2026-06-19T00:00:00Z'), type: 'academic' },
];

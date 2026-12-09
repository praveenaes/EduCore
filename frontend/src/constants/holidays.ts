export interface IndianHoliday {
  date: string; // YYYY-MM-DD
  name: string;
}

export const INDIAN_HOLIDAYS: IndianHoliday[] = [
  // 2026
  { date: '2026-01-01', name: "New Year's Day" },
  { date: '2026-01-14', name: 'Makar Sankranti / Pongal' },
  { date: '2026-01-26', name: 'Republic Day' },
  { date: '2026-03-04', name: 'Holi' },
  { date: '2026-04-14', name: 'Dr. Ambedkar Jayanti' },
  { date: '2026-05-01', name: 'May Day' },
  { date: '2026-08-15', name: 'Independence Day' },
  { date: '2026-10-02', name: 'Gandhi Jayanti' },
  { date: '2026-10-20', name: 'Dussehra / Vijayadashami' },
  { date: '2026-11-08', name: 'Diwali / Deepavali' },
  { date: '2026-12-25', name: 'Christmas' },

  // 2027
  { date: '2027-01-01', name: "New Year's Day" },
  { date: '2027-01-14', name: 'Makar Sankranti / Pongal' },
  { date: '2027-01-26', name: 'Republic Day' },
  { date: '2027-03-22', name: 'Holi' },
  { date: '2027-04-14', name: 'Dr. Ambedkar Jayanti' },
  { date: '2027-05-01', name: 'May Day' },
  { date: '2027-08-15', name: 'Independence Day' },
  { date: '2027-10-02', name: 'Gandhi Jayanti' },
  { date: '2027-10-09', name: 'Dussehra / Vijayadashami' },
  { date: '2027-10-29', name: 'Diwali / Deepavali' },
  { date: '2027-12-25', name: 'Christmas' },
];

export function getHolidayForDate(dateStr: string): string | undefined {
  const clean = dateStr.slice(0, 10);
  const match = INDIAN_HOLIDAYS.find((h) => h.date === clean);
  return match?.name;
}

export function getHolidayInRange(startDateStr: string, endDateStr: string): IndianHoliday | undefined {
  const start = startDateStr.slice(0, 10);
  const end = endDateStr.slice(0, 10);
  if (!start) return undefined;
  if (!end) return INDIAN_HOLIDAYS.find((h) => h.date === start);
  return INDIAN_HOLIDAYS.find((h) => h.date >= start && h.date <= end);
}

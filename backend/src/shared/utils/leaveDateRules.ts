import { LeaveType } from '@/domain/entities/LeaveRequest';

/**
 * Normalizes a YYYY-MM-DD string or Date object to local midnight for calendar-day comparisons.
 */
export function normalizeLeaveLocalDate(value: string | Date): Date {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [year, month, day] = value.trim().split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

/**
 * Checks whether a leave start date satisfies the minimum advance days requirement
 * (casual leave requires at least 2 days advance notice; urgent leaves allow today onward).
 */
export function meetsCasualLeaveAdvanceNotice(type: LeaveType, startDate: string | Date): boolean {
  if (type !== 'casual') return true;

  const minCasualDate = new Date();
  minCasualDate.setHours(0, 0, 0, 0);
  minCasualDate.setDate(minCasualDate.getDate() + 2);

  const normalizedStart = normalizeLeaveLocalDate(startDate);
  return normalizedStart >= minCasualDate;
}

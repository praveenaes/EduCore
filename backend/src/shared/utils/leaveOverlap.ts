import { HalfDaySession, LeaveRequest, LeaveStatus } from '@/domain/entities/LeaveRequest';

export interface LeaveSlotInput {
  startDate: Date | string;
  endDate: Date | string;
  isHalfDay?: boolean;
  halfDaySession?: HalfDaySession;
}

const toDateOnly = (d: Date | string): string =>
  d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10);

const sessionLabel = (session?: HalfDaySession): string =>
  session === 'firstHalf' ? 'Morning (1st Half)' : session === 'secondHalf' ? 'Afternoon (2nd Half)' : 'Half-Day';

function slotsConflict(
  reqStart: string,
  reqEnd: string,
  reqHalfDay: boolean,
  reqSession: HalfDaySession | undefined,
  exStart: string,
  exEnd: string,
  exHalfDay: boolean,
  exSession: HalfDaySession | undefined,
): boolean {
  if (reqStart > exEnd || reqEnd < exStart) {
    return false;
  }

  // If either is full-day, any overlapping date is a conflict
  if (!reqHalfDay || !exHalfDay) {
    return true;
  }

  // Both are half-day: conflict only when targeting the same session
  return reqSession === exSession;
}

/**
 * Checks whether a requested leave slot overlaps any existing leave in the list.
 * Returns a descriptive conflict message if found, or null if valid.
 */
export function findLeaveOverlapConflict(
  requested: LeaveSlotInput,
  existingLeaves: LeaveRequest[],
  options?: {
    excludeLeaveId?: string;
    statusesToCheck?: LeaveStatus[];
  },
): string | null {
  const reqStart = toDateOnly(requested.startDate);
  const reqEnd = toDateOnly(requested.endDate);
  const reqHalfDay = Boolean(requested.isHalfDay);
  const reqSession = reqHalfDay ? requested.halfDaySession : undefined;
  const statuses = options?.statusesToCheck ?? ['pending', 'approved'];

  for (const existing of existingLeaves) {
    if (existing.isDeleted) continue;
    if (options?.excludeLeaveId && existing.id === options.excludeLeaveId) continue;

    if (statuses.includes(existing.status)) {
      const exStart = toDateOnly(existing.startDate);
      const exEnd = toDateOnly(existing.endDate);

      if (
        slotsConflict(
          reqStart,
          reqEnd,
          reqHalfDay,
          reqSession,
          exStart,
          exEnd,
          existing.isHalfDay,
          existing.halfDaySession,
        )
      ) {
        if (reqHalfDay && existing.isHalfDay) {
          return `Duplicate leave: you already have a ${existing.status} ${sessionLabel(existing.halfDaySession)} leave on ${exStart}.`;
        }
        if (existing.isHalfDay) {
          return `Conflict: you already have a ${existing.status} ${sessionLabel(existing.halfDaySession)} leave on ${exStart}.`;
        }
        const dateRange = exStart === exEnd ? exStart : `${exStart} to ${exEnd}`;
        return `Conflict: you already have a ${existing.status} full-day leave covering ${dateRange}.`;
      }
    }

    if (
      statuses.includes('pending') &&
      existing.rescheduleRequest &&
      existing.rescheduleRequest.status === 'pending'
    ) {
      const resStart = toDateOnly(existing.rescheduleRequest.startDate);
      const resEnd = toDateOnly(existing.rescheduleRequest.endDate);
      const resHalfDay = Boolean(existing.rescheduleRequest.isHalfDay);

      if (
        slotsConflict(
          reqStart,
          reqEnd,
          reqHalfDay,
          reqSession,
          resStart,
          resEnd,
          resHalfDay,
          existing.rescheduleRequest.halfDaySession,
        )
      ) {
        const range = resStart === resEnd ? resStart : `${resStart} to ${resEnd}`;
        return `Conflict: a pending reschedule request already covers ${range}.`;
      }
    }
  }

  return null;
}

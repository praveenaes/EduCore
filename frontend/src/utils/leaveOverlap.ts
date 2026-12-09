import type { HalfDaySession, LeaveRequest } from '../types/leave';

const toDateOnly = (d?: string): string => (d || '').split('T')[0];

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
  if (!reqStart || !reqEnd || !exStart || !exEnd) return false;
  if (reqStart > exEnd || reqEnd < exStart) return false;
  if (!reqHalfDay || !exHalfDay) return true;
  return reqSession === exSession;
}

/**
 * Checks whether a requested leave slot overlaps any existing pending/approved leave.
 * Allows opposite half-day sessions (e.g. Morning + Afternoon) on the same day.
 */
export function findClientLeaveOverlap(
  requested: {
    startDate: string;
    endDate: string;
    isHalfDay: boolean;
    halfDaySession?: HalfDaySession;
  },
  existingLeaves: LeaveRequest[],
  excludeLeaveId?: string,
): string | null {
  const reqStart = toDateOnly(requested.startDate);
  const reqEnd = toDateOnly(
    requested.isHalfDay ? requested.startDate : requested.endDate || requested.startDate,
  );
  if (!reqStart) return null;

  for (const existing of existingLeaves) {
    if (excludeLeaveId && existing.id === excludeLeaveId) continue;

    if (existing.status === 'pending' || existing.status === 'approved') {
      const exStart = toDateOnly(existing.startDate);
      const exEnd = toDateOnly(existing.endDate);

      if (
        slotsConflict(
          reqStart,
          reqEnd,
          requested.isHalfDay,
          requested.halfDaySession,
          exStart,
          exEnd,
          Boolean(existing.isHalfDay),
          existing.halfDaySession,
        )
      ) {
        if (requested.isHalfDay && existing.isHalfDay) {
          return `You already have a ${existing.status} ${sessionLabel(existing.halfDaySession)} leave on ${exStart}.`;
        }
        if (existing.isHalfDay) {
          return `You already have a ${existing.status} ${sessionLabel(existing.halfDaySession)} leave on ${exStart}.`;
        }
        const range = exStart === exEnd ? exStart : `${exStart} to ${exEnd}`;
        return `You already have a ${existing.status} full-day leave covering ${range}.`;
      }
    }

    if (existing.rescheduleRequest?.status === 'pending') {
      const resStart = toDateOnly(existing.rescheduleRequest.startDate);
      const resEnd = toDateOnly(existing.rescheduleRequest.endDate);
      if (
        slotsConflict(
          reqStart,
          reqEnd,
          requested.isHalfDay,
          requested.halfDaySession,
          resStart,
          resEnd,
          Boolean(existing.rescheduleRequest.isHalfDay),
          existing.rescheduleRequest.halfDaySession,
        )
      ) {
        const range = resStart === resEnd ? resStart : `${resStart} to ${resEnd}`;
        return `A pending reschedule request already covers ${range}.`;
      }
    }
  }

  return null;
}

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Plus,
  CalendarX,
  FileText,
  MessageSquare,
  ArrowRight,
  LayoutGrid,
  List,
  Edit2,
  Trash2,
  CalendarClock,
  RotateCw,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Sun,
  Moon,
} from 'lucide-react';
import { getStudentAttendanceApi } from '../../services/attendanceService';
import { getStudentLeavesApi, cancelStudentLeaveApi } from '../../services/leaveService';
import type {
  StudentAttendanceRecord,
  DayAttendanceStatus,
} from '../../types/attendance';
import type { LeaveRequest } from '../../types/leave';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { ApplyLeaveModal } from '../../features/attendance/components/ApplyLeaveModal';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { Pagination } from '../../components/Pagination';
import { getHolidayForDate } from '../../constants/holidays';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LEAVES_PAGE_LIMIT = 5;

export const StudentAttendancePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'leaves'>('calendar');
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loadingLeaves, setLoadingLeaves] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [leaveFilter, setLeaveFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [leaveViewMode, setLeaveViewMode] = useState<'cards' | 'table'>('cards');
  const [sortBy, setSortBy] = useState<string>('appliedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [leavePage, setLeavePage] = useState(1);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const today = new Date();
  const [displayedDate, setDisplayedDate] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [records, setRecords] = useState<StudentAttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDayRecord, setSelectedDayRecord] = useState<{
    dateStr: string;
    record?: StudentAttendanceRecord;
    status: DayAttendanceStatus;
    holidayName?: string;
  } | null>(null);

  const currentMonth = displayedDate.getMonth() + 1; // 1-12
  const currentYear = displayedDate.getFullYear();

  const fetchMonthlyAttendance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getStudentAttendanceApi({
        month: currentMonth,
        year: currentYear,
      });
      setRecords(res.data.data.records || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to load attendance records.'
      );
    } finally {
      setLoading(false);
    }
  }, [currentMonth, currentYear]);

  useEffect(() => {
    if (activeTab === 'calendar') {
      fetchMonthlyAttendance();
    }
  }, [fetchMonthlyAttendance, activeTab]);

 //leave 
  const fetchLeaves = useCallback(async () => {
    setLoadingLeaves(true);
    setLeaveError(null);
    try {
      const res = await getStudentLeavesApi();
      setLeaves(res.data.data.leaves || []);
    } catch (err: any) {
      setLeaveError(
        err.response?.data?.message || 'Failed to load leave records.'
      );
    } finally {
      setLoadingLeaves(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  // Edit, Reschedule & Cancel Leave states
  const [editingLeave, setEditingLeave] = useState<LeaveRequest | null>(null);
  const [reschedulingLeave, setReschedulingLeave] = useState<LeaveRequest | null>(null);
  const [cancellingLeave, setCancellingLeave] = useState<LeaveRequest | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const handleConfirmCancel = async () => {
    if (!cancellingLeave) return;
    setIsCancelling(true);
    try {
      await cancelStudentLeaveApi(cancellingLeave.id);
      setCancellingLeave(null);
      fetchLeaves();
      await fetchMonthlyAttendance();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel leave application.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handlePrevMonth = () => {
    setDisplayedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    setSelectedDayRecord(null);
  };

  const handleNextMonth = () => {
    setDisplayedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    setSelectedDayRecord(null);
  };

  const handleJumpToToday = () => {
    setDisplayedDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDayRecord(null);
  };

  const isLeaveUpcoming = (dateStr: string): boolean => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const cleanDateStr = dateStr.split('T')[0];
    const [y, m, d] = cleanDateStr.split('-').map(Number);
    const leaveDate = new Date(y, m - 1, d);
    leaveDate.setHours(0, 0, 0, 0);
    return leaveDate >= now;
  };

  const getAttendanceForDate = useCallback(
    (dateStr: string): { status: DayAttendanceStatus; record?: StudentAttendanceRecord } => {
      const match = records.find((r) => r.date === dateStr || r.date?.startsWith(dateStr));
      
      // Match all approved leaves covering this date
      const dayApprovedLeaves = leaves.filter((l) => {
        if (l.status !== 'approved') return false;
        const start = (l.startDate || '').split('T')[0];
        const end = (l.endDate || '').split('T')[0];
        return dateStr >= start && dateStr <= end;
      });

      if (!match && dayApprovedLeaves.length === 0) return { status: 'none' };

      let firstHalf = match?.firstHalf;
      let secondHalf = match?.secondHalf;

      // Apply approved leaves to sessions so both morning and afternoon leaves are respected
      for (const leave of dayApprovedLeaves) {
        if (!leave.isHalfDay) {
          firstHalf = 'absent';
          secondHalf = 'absent';
        } else if (leave.halfDaySession === 'firstHalf' || (leave as any).session === 'firstHalf') {
          firstHalf = 'absent';
        } else if (leave.halfDaySession === 'secondHalf' || (leave as any).session === 'secondHalf') {
          secondHalf = 'absent';
        }
      }

      const effectiveRecord: StudentAttendanceRecord = {
        id: match?.id || `leave-${dateStr}`,
        date: dateStr,
        firstHalf: firstHalf || 'present',
        secondHalf: secondHalf || 'present',
        remarks: match?.remarks,
      };

      if (firstHalf === 'present' && secondHalf === 'present') {
        return { status: 'present', record: effectiveRecord };
      }
      if (firstHalf === 'absent' && secondHalf === 'absent') {
        return { status: 'absent', record: effectiveRecord };
      }
      return { status: 'partial', record: effectiveRecord };
    },
    [records, leaves]
  );

  const { daysInMonth, startPadding } = useMemo(() => {
    const year = displayedDate.getFullYear();
    const month = displayedDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const days: Date[] = [];
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(year, month, i));
    }

    return {
      daysInMonth: days,
      startPadding: firstDayIndex,
    };
  }, [displayedDate]);

  const stats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let partial = 0;

    for (const r of records) {
      if (r.firstHalf === 'present' && r.secondHalf === 'present') present++;
      else if (r.firstHalf === 'absent' && r.secondHalf === 'absent') absent++;
      else partial++;
    }

    const total = records.length;
    const percentage = total > 0 ? Math.round(((present + partial * 0.5) / total) * 100) : 0;

    return { total, present, absent, partial, percentage };
  }, [records]);

  const monthName = displayedDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const filteredLeaves = useMemo(() => {
    const list = leaveFilter === 'all'
      ? [...leaves]
      : leaves.filter((l) => l.status === leaveFilter);

    return list.sort((a, b) => {
      let aVal = 0;
      let bVal = 0;

      if (sortBy === 'startDate') {
        aVal = new Date(a.startDate).getTime();
        bVal = new Date(b.startDate).getTime();
      } else if (sortBy === 'appliedAt') {
        aVal = new Date(a.appliedAt).getTime();
        bVal = new Date(b.appliedAt).getTime();
      }

      if (aVal === bVal) return 0;
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
  }, [leaves, leaveFilter, sortBy, sortOrder]);

  const totalLeavePages = Math.ceil(filteredLeaves.length / LEAVES_PAGE_LIMIT) || 1;

  useEffect(() => {
    setLeavePage(1);
  }, [leaveFilter, sortBy, sortOrder]);

  const paginatedLeaves = useMemo(() => {
    const startIndex = (leavePage - 1) * LEAVES_PAGE_LIMIT;
    return filteredLeaves.slice(startIndex, startIndex + LEAVES_PAGE_LIMIT);
  }, [filteredLeaves, leavePage]);

  //Safely formats an ISO date string into human-readable format ( "Oct 6, 2026")
  const formatDateDisplay = (dateStr?: string | Date | null) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return String(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return String(dateStr);
    }
  };

  //Calculates the total number of calendar days between a start date and an end date
  const calculateDays = (startStr: string, endStr: string) => {
    try {
      const s = new Date(startStr);
      const e = new Date(endStr);
      const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return Math.max(1, isNaN(diff) ? 1 : diff);
    } catch {
      return 1;
    }
  };


  const getLeaveTypeBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case 'medical':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            Medical / Sick
          </span>
        );
      case 'casual':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 border border-sky-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            Casual Leave
          </span>
        );
      case 'family':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 border border-purple-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
            Family Event / Emergency
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-700 border border-neutral-200/80">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
            {type}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
 {/* Header Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-800">
              {activeTab === 'calendar' ? 'Attendance Calendar' : 'Leave Applications'}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200/80">
              <Sparkles className="h-3 w-3 text-brand-500" />
              Student Portal
            </span>
            <button onClick={()=>handleSort('createdAt')} >sort</button>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            {activeTab === 'calendar'
              ? 'View your daily roll call, monthly attendance percentage, and session remarks.'
              : 'Track your submitted leave requests and check whether leave is granted by your faculty.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {activeTab === 'calendar' && (
            <button
              type="button"
              onClick={handleJumpToToday}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 border border-neutral-200/90 shadow-2xs hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              <CalendarIcon className="h-3.5 w-3.5 text-brand-600" />
              Jump to Current Month
            </button>
          )}
{/* leave apply button */}
          <Button
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setIsApplyModalOpen(true)}
          >
            Apply for Leave
          </Button>
        </div>
      </div>

 {/* Sub-Tabs Navigation */}
      <div className="flex items-center gap-6 border-b border-neutral-200/80">
        <button
          type="button"
          onClick={() => {
            setActiveTab('calendar');
            fetchMonthlyAttendance();
          }}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'calendar'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-neutral-500 hover:text-neutral-700'
          }`}
        >
          <CalendarIcon className="h-4 w-4" />
          Attendance Calendar
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('leaves');
            fetchLeaves();
          }}
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'leaves'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-neutral-500 hover:text-neutral-700'
          }`}
        >
          <CalendarX className="h-4 w-4" />
          Leave Applications
          {leaves.length > 0 && (
            <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 font-medium">
              {leaves.length}
            </span>
          )}
        </button>
      </div>
{/* leave  */}
      {activeTab === 'leaves' ? (
        <div className="space-y-6">
          {/* Leaves Summary Stat Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="group rounded-2xl border border-neutral-200/80 bg-white p-4.5 shadow-2xs hover:border-neutral-300 hover:shadow-xs transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Total Applied
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
                  <FileText className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-neutral-800">{leaves.length}</p>
              <p className="mt-0.5 text-xs text-neutral-400">All student submissions</p>
            </div>


            <div className="group rounded-2xl border border-amber-300/90 bg-linear-to-b from-amber-100/80 via-amber-50/50 to-white dark:border-amber-500/30 dark:from-amber-500/15 dark:via-amber-500/8 dark:to-zinc-900 p-4.5 shadow-2xs hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-xs transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                  Pending Review
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-200/80 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 shadow-2xs">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-amber-800 dark:text-amber-200">
                {leaves.filter((l) => l.status === 'pending').length}
              </p>
              <p className="mt-0.5 text-xs text-amber-700/80 dark:text-amber-300/80 font-medium">Awaiting faculty action</p>
            </div>


            <div className="group rounded-2xl border border-emerald-300/90 bg-linear-to-b from-emerald-100/80 via-emerald-50/50 to-white dark:border-emerald-500/30 dark:from-emerald-500/15 dark:via-emerald-500/8 dark:to-zinc-900 p-4.5 shadow-2xs hover:border-emerald-400 dark:hover:border-emerald-500/50 hover:shadow-xs transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 uppercase tracking-wider">
                  Approved
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-200/80 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 shadow-2xs">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-800 dark:text-emerald-200">
                {leaves.filter((l) => l.status === 'approved').length}
              </p>
              <p className="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-300/80 font-medium">Granted requests</p>
            </div>


            <div className="group rounded-2xl border border-rose-300/90 bg-linear-to-b from-rose-100/80 via-rose-50/50 to-white dark:border-rose-500/30 dark:from-rose-500/15 dark:via-rose-500/8 dark:to-zinc-900 p-4.5 shadow-2xs hover:border-rose-400 dark:hover:border-rose-500/50 hover:shadow-xs transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900 dark:text-rose-300 uppercase tracking-wider">
                  Rejected
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-200/80 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 shadow-2xs">
                  <XCircle className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-rose-800 dark:text-rose-200">
                {leaves.filter((l) => l.status === 'rejected').length}
              </p>
              <p className="mt-0.5 text-xs text-rose-700/80 dark:text-rose-300/80 font-medium">Declined requests</p>
            </div>
          </div>

 {/* Filter Bar & View Toggle */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
            <div className="flex items-center gap-1 rounded-xl bg-neutral-100 p-1 border border-neutral-200/80 w-fit">
              {(
                [
                  { id: 'all', label: 'All', count: leaves.length },
                  {
                    id: 'pending',
                    label: 'Pending',
                    count: leaves.filter((l) => l.status === 'pending').length,
                  },
                  {
                    id: 'approved',
                    label: 'Approved',
                    count: leaves.filter((l) => l.status === 'approved').length,
                  },
                  {
                    id: 'rejected',
                    label: 'Rejected',
                    count: leaves.filter((l) => l.status === 'rejected').length,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeaveFilter(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    leaveFilter === tab.id
                      ? tab.id === 'pending'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40 shadow-2xs'
                        : tab.id === 'approved'
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-500/40 shadow-2xs'
                        : tab.id === 'rejected'
                        ? 'bg-rose-100 text-rose-900 border border-rose-300 dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-500/40 shadow-2xs'
                        : 'bg-white text-neutral-800 shadow-2xs border border-neutral-200'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      leaveFilter === tab.id
                        ? tab.id === 'pending'
                          ? 'bg-amber-200/90 text-amber-900 dark:bg-amber-500/30 dark:text-amber-100 font-bold'
                          : tab.id === 'approved'
                          ? 'bg-emerald-200/90 text-emerald-900 dark:bg-emerald-500/30 dark:text-emerald-100 font-bold'
                          : tab.id === 'rejected'
                          ? 'bg-rose-200/90 text-rose-900 dark:bg-rose-500/30 dark:text-rose-100 font-bold'
                          : 'bg-neutral-100 text-neutral-700 font-bold'
                        : 'bg-neutral-200/60 text-neutral-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl bg-neutral-100 p-1 border border-neutral-200/80">
                <button
                  type="button"
                  title="Grid View"
                  onClick={() => setLeaveViewMode('cards')}
                  className={`rounded-lg p-1.5 text-xs transition cursor-pointer ${
                    leaveViewMode === 'cards'
                      ? 'bg-white text-brand-600 shadow-2xs'
                      : 'text-neutral-400 hover:text-neutral-600'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Table View"
                  onClick={() => setLeaveViewMode('table')}
                  className={`rounded-lg p-1.5 text-xs transition cursor-pointer ${
                    leaveViewMode === 'table'
                      ? 'bg-white text-brand-600 shadow-2xs'
                      : 'text-neutral-400 hover:text-neutral-600'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

  {/* Leaves List */}
          {leaveError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
              <p className="font-semibold">{leaveError}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={fetchLeaves}
              >
                Try Again
              </Button>
            </div>
          ) : loadingLeaves ? (
            <div className="flex h-56 items-center justify-center rounded-2xl border border-neutral-200/80 bg-white shadow-2xs">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-3 border-brand-500 border-t-transparent" />
                <p className="text-xs font-medium text-neutral-400">Loading your leave requests…</p>
              </div>
            </div>
          ) : filteredLeaves.length === 0 ? (
            <EmptyState
              title={leaveFilter === 'all' ? 'No Leave Applications Yet' : `No ${leaveFilter} leaves found`}
              description={
                leaveFilter === 'all'
                  ? 'You have not submitted any leave applications. Click "Apply for Leave" to request time off.'
                  : `You currently have no leave requests with status "${leaveFilter}".`
              }
              action={
                <Button size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setIsApplyModalOpen(true)}>
                  Apply for Leave
                </Button>
              }
            />
          ) : leaveViewMode === 'cards' ? (
   /* Cards View */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLeaves.map((leave) => {
                const days = calculateDays(leave.startDate, leave.endDate);
                const cardColorStyle =
                  leave.status === 'approved'
                    ? 'border-emerald-300/80 bg-linear-to-br from-emerald-50/70 via-white to-emerald-50/30 hover:border-emerald-400 dark:border-emerald-500/30 dark:from-emerald-500/12 dark:via-zinc-900 dark:to-zinc-900 dark:hover:border-emerald-500/50'
                    : leave.status === 'pending'
                    ? 'border-amber-300/80 bg-linear-to-br from-amber-50/70 via-white to-amber-50/30 hover:border-amber-400 dark:border-amber-500/30 dark:from-amber-500/12 dark:via-zinc-900 dark:to-zinc-900 dark:hover:border-amber-500/50'
                    : 'border-rose-300/80 bg-linear-to-br from-rose-50/70 via-white to-rose-50/30 hover:border-rose-400 dark:border-rose-500/30 dark:from-rose-500/12 dark:via-zinc-900 dark:to-zinc-900 dark:hover:border-rose-500/50';

                const dateBannerStyle =
                  leave.status === 'approved'
                    ? 'bg-emerald-100/60 border-emerald-200 text-emerald-950 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-200'
                    : leave.status === 'pending'
                    ? 'bg-amber-100/60 border-amber-200 text-amber-950 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-200'
                    : 'bg-rose-100/60 border-rose-200 text-rose-950 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-200';

                const daysBadgeStyle =
                  leave.status === 'approved'
                    ? 'bg-emerald-200/90 text-emerald-900 border border-emerald-300/80 dark:bg-emerald-500/25 dark:text-emerald-200 dark:border-emerald-500/40'
                    : leave.status === 'pending'
                    ? 'bg-amber-200/90 text-amber-900 border border-amber-300/80 dark:bg-amber-500/25 dark:text-amber-200 dark:border-amber-500/40'
                    : 'bg-rose-200/90 text-rose-900 border border-rose-300/80 dark:bg-rose-500/25 dark:text-rose-200 dark:border-rose-500/40';

                return (
                  <div
                    key={leave.id}
                    className={`flex flex-col justify-between rounded-2xl border p-5 shadow-2xs hover:shadow-xs transition space-y-4 ${cardColorStyle}`}
                  >
                    <div className="space-y-3.5">
   {/* Top: Leave Category & Status Badge */}
                      <div className="flex items-center justify-between gap-2">
                        {getLeaveTypeBadge(leave.type)}
                        <div>
                          {leave.status === 'approved' && (
                            <Badge variant="success">Approved</Badge>
                          )}
                          {leave.status === 'pending' && (
                            <Badge variant="warning">Pending Review</Badge>
                          )}
                          {leave.status === 'rejected' && (
                            <Badge variant="danger">Rejected</Badge>
                          )}
                        </div>
                      </div>

          {/* Date Highlight Box */}
                      <div className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${dateBannerStyle}`}>
                        <div className="flex items-center gap-2 font-semibold">
                          <CalendarIcon className="h-4 w-4 shrink-0 opacity-80" />
                          <span>{formatDateDisplay(leave.startDate)}</span>
                          {!leave.isHalfDay && (
                            <>
                              <ArrowRight className="h-3 w-3 opacity-60 shrink-0" />
                              <span>{formatDateDisplay(leave.endDate)}</span>
                            </>
                          )}
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${daysBadgeStyle}`}>
                          {leave.isHalfDay
                            ? leave.halfDaySession === 'firstHalf'
                              ? 'Half Day (Morning)'
                              : 'Half Day (Afternoon)'
                            : `${days} ${days === 1 ? 'Day' : 'Days'}`}
                        </span>
                      </div>

                    
  {/* Reason Description */}
                      <div className="space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                          Reason
                        </p>
                        <p className="text-xs text-neutral-700 bg-neutral-50/60 rounded-xl p-3 border border-neutral-100 leading-relaxed">
                          {leave.reason}
                        </p>
                      </div>

 {/* Teacher Feedback / Remarks */}
                      {leave.remarks && (
                        <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3 text-xs space-y-1">
                          <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                            <MessageSquare className="h-3.5 w-3.5 text-amber-600" />
                            <span>Faculty Remarks</span>
                          </div>
                          <p className="text-neutral-700 italic">“{leave.remarks}”</p>
                        </div>
                      )}

                    </div>

  {/* Card Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-xs text-neutral-400">
                      <span className="text-neutral-500 dark:text-zinc-400">Applied on {formatDateDisplay(leave.appliedAt)}</span>
                      {leave.status === 'pending' && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingLeave(leave)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-neutral-600 bg-neutral-100 hover:bg-neutral-200 hover:text-neutral-900 rounded-lg transition cursor-pointer"
                            title="Update Leave Application"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span>Update</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancellingLeave(leave)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition cursor-pointer border border-rose-200/60"
                            title="Cancel Leave Application"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      )}
                      {leave.status === 'approved' && isLeaveUpcoming(leave.startDate) && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReschedulingLeave(leave)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-lg transition cursor-pointer border border-brand-200/60"
                            title="Reschedule Leave"
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                            <span>Reschedule</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancellingLeave(leave)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition cursor-pointer border border-rose-200/60"
                            title="Cancel Approved Leave"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
 /* Table View */
            <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200/80 bg-neutral-50/70 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleSort('startDate')}
                          className="flex items-center gap-1 hover:text-neutral-900 transition-colors cursor-pointer font-semibold uppercase tracking-wider"
                        >
                          Dates
                          {sortBy === 'startDate' ? (
                            sortOrder === 'asc' ? (
                              <ArrowUp className="h-3.5 w-3.5 text-brand-600" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5 text-brand-600" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 text-neutral-300 hover:text-neutral-400" />
                          )}
                        </button>
                      </th>
                      <th className="px-4 py-3.5">Type</th>
                      <th className="px-5 py-3.5">Reason</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Teacher Note</th>
                      <th className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleSort('appliedAt')}
                          className="flex items-center gap-1 hover:text-neutral-900 transition-colors cursor-pointer font-semibold uppercase tracking-wider"
                        >
                          Applied On
                          {sortBy === 'appliedAt' ? (
                            sortOrder === 'asc' ? (
                              <ArrowUp className="h-3.5 w-3.5 text-brand-600" />
                            ) : (
                              <ArrowDown className="h-3.5 w-3.5 text-brand-600" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 text-neutral-300 hover:text-neutral-400" />
                          )}
                        </button>
                      </th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 text-neutral-700">
                    {paginatedLeaves.map((leave) => {
                      const days = calculateDays(leave.startDate, leave.endDate);

                      return (
                        <tr key={leave.id} className="hover:bg-neutral-50/50 transition-colors">
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="font-semibold text-neutral-800">
                              {leave.isHalfDay
                                ? formatDateDisplay(leave.startDate)
                                : `${formatDateDisplay(leave.startDate)} → ${formatDateDisplay(leave.endDate)}`}
                            </div>
                            <span className="text-xs text-neutral-400 font-medium">
                              {leave.isHalfDay
                                ? leave.halfDaySession === 'firstHalf'
                                  ? 'Half Day (Morning)'
                                  : 'Half Day (Afternoon)'
                                : `${days} day${days !== 1 ? 's' : ''}`}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            {getLeaveTypeBadge(leave.type)}
                          </td>
                          <td className="px-5 py-4 max-w-xs truncate text-neutral-600">
                            {leave.reason}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            {leave.status === 'approved' && (
                              <Badge variant="success">Approved</Badge>
                            )}
                            {leave.status === 'pending' && (
                              <Badge variant="warning">Pending Review</Badge>
                            )}
                            {leave.status === 'rejected' && (
                              <Badge variant="danger">Rejected</Badge>
                            )}
                          </td>
                          <td className="px-5 py-4 text-xs text-neutral-500 max-w-xs">
                            {leave.remarks ? (
                              <span className="text-neutral-700 italic">“{leave.remarks}”</span>
                            ) : (
                              <span className="text-neutral-300">—</span>
                            )}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-xs text-neutral-400">
                            {formatDateDisplay(leave.appliedAt)}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-right">
                            {leave.status === 'pending' ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingLeave(leave)}
                                  className="p-1.5 text-neutral-500 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition cursor-pointer"
                                  title="Update Leave Application"
                                >
                                  <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancellingLeave(leave)}
                                  className="p-1.5 text-neutral-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                  title="Cancel Leave Application"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            ) : leave.status === 'approved' && isLeaveUpcoming(leave.startDate) ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setReschedulingLeave(leave)}
                                  className="p-1.5 text-brand-600 hover:text-brand-800 rounded-lg hover:bg-brand-50 transition cursor-pointer"
                                  title="Reschedule Leave"
                                >
                                  <CalendarClock className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancellingLeave(leave)}
                                  className="p-1.5 text-neutral-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                  title="Cancel Approved Leave"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-neutral-300">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredLeaves.length > 0 && (
                <div className="border-t border-neutral-100 p-4">
                  <Pagination
                    currentPage={leavePage}
                    totalPages={totalLeavePages}
                    onPageChange={setLeavePage}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
{/* Summary Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-2xs">
          <p className="text-xs font-medium text-neutral-500">Recorded Days</p>
          <p className="mt-1 text-2xl font-extrabold text-neutral-800">{stats.total}</p>
          <span className="text-[11px] text-neutral-400">Total sessions</span>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-2xs">
          <div className="flex items-center gap-1 text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <p className="text-xs font-semibold">Full Present</p>
          </div>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">{stats.present}</p>
          <span className="text-[11px] text-emerald-600">Both halves present</span>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 shadow-2xs">
          <div className="flex items-center gap-1 text-rose-700">
            <XCircle className="h-3.5 w-3.5 text-rose-600" />
            <p className="text-xs font-semibold">Full Absent</p>
          </div>
          <p className="mt-1 text-2xl font-extrabold text-rose-700">{stats.absent}</p>
          <span className="text-[11px] text-rose-600">Both halves absent</span>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 shadow-2xs">
          <div className="flex items-center gap-1 text-amber-800">
            <Clock className="h-3.5 w-3.5 text-amber-600" />
            <p className="text-xs font-semibold">Half Day</p>
          </div>
          <p className="mt-1 text-2xl font-extrabold text-amber-800">{stats.partial}</p>
          <span className="text-[11px] text-amber-600">One half attended</span>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-brand-200/80 bg-brand-50/50 p-4 shadow-2xs">
          <p className="text-xs font-semibold text-brand-800">Attendance Rate</p>
          <p className="mt-1 text-2xl font-extrabold text-brand-700">
            {stats.percentage}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brand-200">
            <div
              className="h-full bg-brand-600 transition-all duration-300 rounded-full"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>
      </div>

{/* Main Calendar Card */}
      <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-2xs">
        {/* Month Navigation Toolbar */}
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="inline-flex items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-brand-600" />
            <span className="text-base font-bold text-neutral-800">{monthName}</span>
            <button
              type="button"
              onClick={fetchMonthlyAttendance}
              title="Refresh attendance records"
              className="ml-1 p-1 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            className="inline-flex items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

 {/* Loading Spinner */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
              <p className="text-xs font-medium text-neutral-400">Loading attendance…</p>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-6 text-center text-red-600">
            <p className="font-semibold">{error}</p>
            <button
              onClick={fetchMonthlyAttendance}
              className="mt-2 text-xs font-semibold text-red-700 underline"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
   {/* Weekday Labels */}
            <div className="mb-2 grid grid-cols-7 gap-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-bold uppercase tracking-wider text-neutral-400 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-2 place-items-stretch">
              {Array(startPadding)
                .fill(null)
                .map((_, idx) => (
                  <div key={`padding-${idx}`} className="h-14 sm:h-16 rounded-xl bg-neutral-50/40" />
                ))}

              {daysInMonth.map((day) => {
                const year = day.getFullYear();
                const month = String(day.getMonth() + 1).padStart(2, '0');
                const dateNum = String(day.getDate()).padStart(2, '0');
                const dateStr = `${year}-${month}-${dateNum}`;

                const { status, record } = getAttendanceForDate(dateStr);
                const holidayName = getHolidayForDate(dateStr);
                const isHoliday = Boolean(holidayName);
                const isCurrentCalendarDay = day.toDateString() === today.toDateString();

                let bgStyle = 'bg-neutral-100 text-neutral-400 border border-neutral-200/60';
                if (isHoliday) {
                  bgStyle = 'bg-purple-500 text-white font-bold shadow-xs hover:bg-purple-600';
                } else if (status === 'present') {
                  bgStyle = 'bg-emerald-500 text-white font-bold shadow-xs hover:bg-emerald-600';
                } else if (status === 'absent') {
                  bgStyle = 'bg-red-500 text-white font-bold shadow-xs hover:bg-red-600';
                } else if (status === 'partial') {
                  bgStyle = 'bg-amber-400 text-white font-bold shadow-xs hover:bg-amber-500';
                }

                const ringStyle = isCurrentCalendarDay
                  ? 'ring-2 ring-brand-500 ring-offset-2'
                  : '';

                const isSelected = selectedDayRecord?.dateStr === dateStr;
                const selectedStyle = isSelected ? 'scale-105 shadow-md' : '';

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDayRecord({ dateStr, record, status, holidayName })}
                    className={`group relative flex flex-col items-center justify-center h-14 sm:h-16 rounded-xl transition-all cursor-pointer ${bgStyle} ${ringStyle} ${selectedStyle}`}
                  >
                    <span className="text-sm sm:text-base">{day.getDate()}</span>
                    {isHoliday ? (
                      <span className="text-[8px] sm:text-[9px] opacity-95 font-semibold text-center leading-tight truncate max-w-full px-1">
                        {holidayName}
                      </span>
                    ) : status !== 'none' && (
                      <span className="text-[9px] sm:text-[10px] opacity-90 font-medium text-center leading-tight">
                        {status === 'partial'
                          ? record?.firstHalf === 'absent'
                            ? 'Morning Absent'
                            : record?.secondHalf === 'absent'
                            ? 'Afternoon Absent'
                            : 'Half Day'
                          : status}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

   {/* Selected Date Detail Drawer */}
            {selectedDayRecord && (() => {
              const cleanDate = selectedDayRecord.dateStr;
              const matchingLeaves = leaves.filter((l) => {
                if (l.status !== 'approved') return false;
                const start = (l.startDate || '').split('T')[0];
                const end = (l.endDate || '').split('T')[0];
                return cleanDate >= start && cleanDate <= end;
              });

              const morningLeave = matchingLeaves.find(
                (l) => !l.isHalfDay || l.halfDaySession === 'firstHalf' || (l as any).session === 'firstHalf'
              );
              const afternoonLeave = matchingLeaves.find(
                (l) => !l.isHalfDay || l.halfDaySession === 'secondHalf' || (l as any).session === 'secondHalf'
              );

              const formattedDate = new Date(selectedDayRecord.dateStr + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              const firstHalf = selectedDayRecord.record?.firstHalf;
              const secondHalf = selectedDayRecord.record?.secondHalf;

              return (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
                  onClick={() => setSelectedDayRecord(null)}
                >
                  <div
                    className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-neutral-100 flex flex-col gap-5 animate-in zoom-in-95 duration-200"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Header with Calendar Badge & Close Button */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${selectedDayRecord.holidayName ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-brand-50 text-brand-600 border-brand-100'} border shadow-2xs`}>
                          <CalendarIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-neutral-800">
                            {selectedDayRecord.holidayName ? 'School Holiday' : 'Daily Attendance'}
                          </h3>
                          <p className={`text-xs font-semibold ${selectedDayRecord.holidayName ? 'text-purple-600' : 'text-brand-600'}`}>
                            {formattedDate}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedDayRecord(null)}
                        className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>

                    {selectedDayRecord.holidayName ? (
                      <div className="rounded-2xl border border-purple-200 bg-purple-50/80 p-4 space-y-3 text-center">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700 border border-purple-200 shadow-2xs">
                          🎉 {selectedDayRecord.holidayName}
                        </div>
                        <h4 className="text-sm font-extrabold text-neutral-800">
                          Official School Holiday
                        </h4>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          School is closed today for <strong>{selectedDayRecord.holidayName}</strong>.
                          Since it is a declared holiday, attendance is not marked and no leave application is required.
                        </p>
                      </div>
                    ) : (
                      /* Sessions Breakdown */
                      <div className="space-y-3">
                        {/* Morning Session Group */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between rounded-2xl bg-neutral-50/80 p-3.5 border border-neutral-100">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <Sun className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-neutral-800">Morning Session</p>
                                <p className="text-[10px] text-neutral-400 font-medium">1st Half</p>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                                firstHalf === 'present'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : firstHalf === 'absent'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : 'bg-neutral-100 text-neutral-600 border border-neutral-200'
                              }`}
                            >
                              {firstHalf === 'present' && <CheckCircle2 className="h-3 w-3" />}
                              {firstHalf === 'absent' && <XCircle className="h-3 w-3" />}
                              {firstHalf ?? 'No session'}
                            </span>
                          </div>

                          {/* Morning Leave Reason (directly below Morning Session) */}
                          {firstHalf === 'absent' && morningLeave && (
                            <div className="ml-2 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                                  Absence Reason
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700 border border-emerald-200">
                                  Approved Leave
                                </span>
                              </div>
                              <p className="text-xs font-medium text-neutral-800 italic">
                                "{morningLeave.reason}"
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Afternoon Session Group */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between rounded-2xl bg-neutral-50/80 p-3.5 border border-neutral-100">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <Moon className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-neutral-800">Afternoon Session</p>
                                <p className="text-[10px] text-neutral-400 font-medium">2nd Half</p>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                                secondHalf === 'present'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : secondHalf === 'absent'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : 'bg-neutral-100 text-neutral-600 border border-neutral-200'
                              }`}
                            >
                              {secondHalf === 'present' && <CheckCircle2 className="h-3 w-3" />}
                              {secondHalf === 'absent' && <XCircle className="h-3 w-3" />}
                              {secondHalf ?? 'No session'}
                            </span>
                          </div>

                          {/* Afternoon Leave Reason (directly below Afternoon Session) */}
                          {secondHalf === 'absent' && afternoonLeave && (
                            <div className="ml-2 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                                  Absence Reason
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700 border border-emerald-200">
                                  Approved Leave
                                </span>
                              </div>
                              <p className="text-xs font-medium text-neutral-800 italic">
                                "{afternoonLeave.reason}"
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

  {/* Bottom Color Legend  */}
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-neutral-100 pt-4 text-xs font-medium text-neutral-600">
              <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[11px]">
                Legend:
              </span>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-emerald-500 shrink-0" />
                <span>Present (Full Day)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-red-500 shrink-0" />
                <span>Absent (Full Day)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-amber-400 shrink-0" />
                <span>Partial (Half Day)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-purple-500 shrink-0" />
                <span>Holiday (School Closed)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-neutral-100 border border-neutral-200 shrink-0" />
                <span>No Session / Weekend</span>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )}

      {/* Apply, Edit & Reschedule Leave Modal */}
      <ApplyLeaveModal
        isOpen={isApplyModalOpen || Boolean(editingLeave) || Boolean(reschedulingLeave)}
        onClose={() => {
          setIsApplyModalOpen(false);
          setEditingLeave(null);
          setReschedulingLeave(null);
        }}
        onSuccess={() => {
          fetchLeaves();
          fetchMonthlyAttendance();
        }}
        leave={reschedulingLeave || editingLeave}
        mode={reschedulingLeave ? 'reschedule' : editingLeave ? 'edit' : 'apply'}
        existingLeaves={leaves}
      />

      {/* Cancel Leave Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(cancellingLeave)}
        title={cancellingLeave?.status === 'approved' ? 'Cancel Approved Leave' : 'Cancel Leave Application'}
        message={
          cancellingLeave?.status === 'approved'
            ? 'Are you sure you want to cancel this approved leave? This action cannot be undone.'
            : 'Are you sure you want to cancel this leave application? This action cannot be undone.'
        }
        confirmText="Cancel Leave"
        cancelText="Keep Leave"
        confirmVariant="danger"
        loading={isCancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancellingLeave(null)}
      />
    </div>
  );
};

export default StudentAttendancePage;

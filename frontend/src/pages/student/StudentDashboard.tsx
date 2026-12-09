import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Layers,
  Building2,
  Calendar,
  UserCheck,
  ShieldCheck,
  BookMarked,
  User,
  Sparkles,
  CheckCircle2,
  FileCheck,
  Award,
  Wallet,
  Printer,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { getStudentCurriculumApi } from '../../services/studentService';
import { getStudentDashboardStatisticsApi } from '../../services/dashboardService';
import type { StudentCurriculumResponse } from '../../types/student';
import type { StudentDashboardData } from '../../types/dashboard';
import { DashboardNotifications } from '../../components/dashboard/DashboardNotifications';
import { DashboardReportModal } from '../../components/dashboard/DashboardReportModal';

const HOMEWORK_COLORS: Record<string, string> = {
  Pending: '#f59e0b',
  Submitted: '#3b82f6',
  Verified: '#10b981',
  Redo: '#ef4444',
  Late: '#8b5cf6',
};

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<StudentCurriculumResponse['data'] | null>(null);
  const [stats, setStats] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);

  useEffect(() => {
    Promise.all([getStudentCurriculumApi(), getStudentDashboardStatisticsApi()])
      .then(([currRes, statsRes]) => {
        setData(currRes.data.data);
        setStats(statsRes.data.data);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load academic details.'))
      .finally(() => setLoading(false));
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
          <p className="text-xs font-medium text-neutral-400">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center text-red-600 shadow-xs">
        <p className="font-semibold">{error || 'Unable to load academic placement.'}</p>
        <p className="mt-1 text-xs text-red-400">Please try refreshing or contact your institution support.</p>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-200/80 pb-5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-800">
              {stats?.profile.name ? `Welcome, ${stats.profile.name}` : 'Academic Dashboard'}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 border border-brand-200/80">
              <Sparkles className="h-3 w-3 text-brand-500" />
              Active Term
            </span>
          </div>
          <p className="mt-1 text-sm text-neutral-500">
            Overview of your attendance, homework progress, exam performance, fees, and curriculum.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {stats?.profile.admissionNumber && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-mono font-bold text-neutral-700 border border-neutral-200/90 shadow-xs">
              <span className="text-neutral-400 font-sans font-medium">ID:</span>
              {stats.profile.admissionNumber}
            </div>
          )}
          <div className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 border border-neutral-200/90 shadow-xs">
            <span className="text-neutral-400">Batch:</span>
            <span className="font-bold text-neutral-800">{data.batch.name}</span>
          </div>
          {stats && (
            <button
              type="button"
              onClick={() => setIsReportOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 shadow-xs hover:bg-neutral-50 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-brand-600" />
              Print / Save Report
            </button>
          )}
        </div>
      </div>

      {/* Operational KPI Summary Strip */}
      {stats && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div
              onClick={() => navigate('/student/attendance')}
              className="cursor-pointer rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Attendance (Month)</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2.5 text-3xl font-black text-neutral-900">{stats.attendance.percentage}%</p>
              <p className="mt-1 text-xs text-neutral-500">
                {stats.attendance.presentDays}/{stats.attendance.currentMonthDays} present • {stats.attendance.recentLeaves} leaves (30d)
              </p>
            </div>

            <div
              onClick={() => navigate('/student/homework')}
              className="cursor-pointer rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Homework Progress</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FileCheck className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2.5 text-3xl font-black text-neutral-900">{stats.homework.completionRate}%</p>
              <p className="mt-1 text-xs text-neutral-500">
                {stats.homework.pending} pending • {stats.homework.verified} verified of {stats.homework.total}
              </p>
            </div>

            <div
              onClick={() => navigate('/student/results')}
              className="cursor-pointer rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Assessment Pass Rate</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Award className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2.5 text-3xl font-black text-neutral-900">{stats.assessments.passRate}%</p>
              <p className="mt-1 text-xs text-neutral-500">
                Avg marks: {stats.assessments.averageMarks} • {stats.assessments.upcomingCount} upcoming
              </p>
            </div>

            <div
              onClick={() => navigate('/student/fees')}
              className="cursor-pointer rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Fee Balance</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Wallet className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-2.5 text-3xl font-black text-neutral-900">
                {formatCurrency(stats.financial.pendingAmount)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {stats.financial.paymentRate}% paid ({stats.financial.completedCount}/{stats.financial.totalFees} fees)
              </p>
            </div>
          </div>

          {/* Graphical Analytics Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Monthly Attendance Trend */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-neutral-900">Attendance Trend</h2>
                  <p className="text-xs text-neutral-500">Last 6 months attendance %</p>
                </div>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  {stats.attendance.percentage}% this month
                </span>
              </div>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.attendance.monthlyTrend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="studentAttendFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e3ea" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5b6273" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#5b6273" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(val: any) => [`${val}%`, 'Attendance']}
                      contentStyle={{ borderRadius: '12px', borderColor: '#e0e3ea', fontSize: '12px' }}
                    />
                    <Area type="monotone" dataKey="percentage" stroke="#10b981" strokeWidth={2.5} fill="url(#studentAttendFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Homework Status Donut */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-neutral-900">Homework Status</h2>
                <p className="text-xs text-neutral-500">Distribution across assigned tasks</p>
              </div>
              {stats.homework.statusBreakdown.length === 0 ? (
                <p className="py-16 text-center text-xs text-neutral-400">No homework assigned yet.</p>
              ) : (
                <div className="relative h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.homework.statusBreakdown}
                        dataKey="count"
                        nameKey="status"
                        innerRadius={48}
                        outerRadius={70}
                        paddingAngle={3}
                      >
                        {stats.homework.statusBreakdown.map((item) => (
                          <Cell key={item.status} fill={HOMEWORK_COLORS[item.status] || '#64748b'} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#e0e3ea', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-black text-neutral-900">{stats.homework.completionRate}%</span>
                    <span className="text-[10px] font-semibold uppercase text-neutral-400">Done</span>
                  </div>
                </div>
              )}
              <div className="flex flex-wrap gap-2 mt-2">
                {stats.homework.statusBreakdown.map((item) => (
                  <span key={item.status} className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-50 px-2.5 py-1 text-[11px] font-semibold text-neutral-700">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: HOMEWORK_COLORS[item.status] || '#64748b' }} />
                    {item.status}: {item.count}
                  </span>
                ))}
              </div>
            </div>

            {/* Recent Assessment Scores BarChart */}
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-neutral-900">Assessment Scores</h2>
                  <p className="text-xs text-neutral-500">Recent exam percentage</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/student/results')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                >
                  Results <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {stats.assessments.recentScores.length === 0 ? (
                <p className="py-16 text-center text-xs text-neutral-400">No published assessment results yet.</p>
              ) : (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.assessments.recentScores} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e3ea" vertical={false} />
                      <XAxis dataKey="title" tick={{ fontSize: 10, fill: '#5b6273' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#5b6273' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        formatter={(val: any) => [`${val}%`, 'Score']}
                        contentStyle={{ borderRadius: '12px', borderColor: '#e0e3ea', fontSize: '12px' }}
                      />
                      <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                        {stats.assessments.recentScores.map((s, idx) => (
                          <Cell key={idx} fill={s.isPassed ? '#3a64db' : '#ef4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Financial Progress + 30-Day Activity */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-neutral-900">Fee Payment Status</h2>
                  <p className="text-xs text-neutral-500">Your tuition and institutional fee summary</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/student/fees')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
                >
                  Manage Fees <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="rounded-xl bg-neutral-50 p-3 border border-neutral-100">
                  <span className="text-[11px] text-neutral-500 block">Total</span>
                  <span className="text-base font-bold text-neutral-900">{formatCurrency(stats.financial.totalAmount)}</span>
                </div>
                <div className="rounded-xl bg-emerald-50/70 p-3 border border-emerald-100">
                  <span className="text-[11px] text-emerald-700 block">Paid</span>
                  <span className="text-base font-bold text-emerald-700">{formatCurrency(stats.financial.paidAmount)}</span>
                </div>
                <div className="rounded-xl bg-amber-50/70 p-3 border border-amber-100">
                  <span className="text-[11px] text-amber-700 block">Pending</span>
                  <span className="text-base font-bold text-amber-700">{formatCurrency(stats.financial.pendingAmount)}</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-neutral-600">Payment Progress</span>
                <span className="font-bold text-emerald-600">{stats.financial.paymentRate}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.min(100, stats.financial.paymentRate)}%` }}
                />
              </div>
            </div>

            <DashboardNotifications viewAllPath="/student/notifications" />
          </div>
        </>
      )}

      {/* Academic Placement Overview (Existing 7+ Features) */}
      <section className="rounded-2xl border border-slate-200 bg-slate-100/70 p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Academic Placement Overview
            </h2>
            <p className="text-xs text-slate-400">Your core curriculum structure and current enrollment</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-indigo-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Program</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 shadow-xs">
                  <GraduationCap className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">{data.program.name}</p>
            </div>
            {data.program.code && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">Code</span>
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-mono font-bold text-indigo-700 border border-indigo-200 shadow-xs">
                  {data.program.code}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-violet-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Course</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 border border-violet-100 text-violet-600 shadow-xs">
                  <BookOpen className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">{data.course.name}</p>
            </div>
            {data.course.code && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">Code</span>
                <span className="inline-flex items-center rounded-md bg-violet-50 px-2.5 py-0.5 text-xs font-mono font-bold text-violet-700 border border-violet-200 shadow-xs">
                  {data.course.code}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-sky-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Level / Semester</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 border border-sky-100 text-sky-600 shadow-xs">
                  <Layers className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">{data.level.levelName}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Position</span>
              <span className="inline-flex items-center rounded-md bg-sky-50 px-2.5 py-0.5 text-xs font-mono font-bold text-sky-700 border border-sky-200 shadow-xs">
                Level {data.level.levelNumber}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Batch</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 border border-amber-100 text-amber-600 shadow-xs">
                  <BookMarked className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">{data.batch.name}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Division</span>
              <span className="inline-flex items-center rounded-md bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200 shadow-xs">
                Enrolled Batch
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-teal-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Center / Campus</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 border border-teal-100 text-teal-600 shadow-xs">
                  <Building2 className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">{data.center.name}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Campus</span>
              <span className="inline-flex items-center rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 border border-teal-200 shadow-xs">
                Active Branch
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Academic Year</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 border border-rose-100 text-rose-600 shadow-xs">
                  <Calendar className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">{data.academicYear.name}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Cycle</span>
              <span className="inline-flex items-center rounded-md bg-rose-50 px-2.5 py-0.5 text-xs font-mono font-medium text-rose-700 border border-rose-200 shadow-xs">
                Session
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-blue-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Batch Teacher</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-600 shadow-xs">
                  <UserCheck className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">{data.batchTeacher.name}</p>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Faculty ID</span>
              {data.batchTeacher.employeeId ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-mono font-bold text-blue-700 border border-blue-200 ring-1 ring-blue-500/10 shadow-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                  {data.batchTeacher.employeeId}
                </span>
              ) : (
                <span className="text-xs text-slate-400 italic">Unassigned</span>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Student Status</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 shadow-xs">
                  <ShieldCheck className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-base font-bold text-slate-800 leading-snug">Enrollment Status</p>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Current</span>
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-0.5 text-xs font-bold border shadow-xs ${
                  data.studentStatus === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-500/20'
                    : 'bg-red-50 text-red-700 border-red-200 ring-1 ring-red-500/20'
                }`}
              >
                <span className="relative flex h-2 w-2">
                  {data.studentStatus === 'Active' && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      data.studentStatus === 'Active' ? 'bg-emerald-500' : 'bg-red-500'
                    }`}
                  />
                </span>
                <span>{data.studentStatus}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Assigned Subjects & Faculty Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-800">Assigned Subjects & Faculty</h2>
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 border border-indigo-200 shadow-xs">
                {data.subjects.length} Subjects
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Curriculum subjects taught in your current level ({data.level.levelName}).
            </p>
          </div>
        </div>

        {data.subjects.length === 0 ? (
          <div className="py-12 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200">
            <BookOpen className="mx-auto h-8 w-8 text-slate-300 mb-2" />
            <p className="text-sm font-medium text-slate-600">No subjects assigned to this level yet.</p>
            <p className="text-xs text-slate-400 mt-0.5">Assigned subjects will appear once scheduled by administration.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 shadow-xs">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100/90 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Subject Code</th>
                  <th className="px-5 py-3.5">Assigned Teacher</th>
                  <th className="px-5 py-3.5">Employee ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.subjects.map((subj) => (
                  <tr key={subj.id} className="transition-colors hover:bg-indigo-50/30">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 shadow-xs">
                          <BookOpen className="h-4 w-4" />
                        </div>
                        <span className="font-semibold text-slate-800">{subj.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-mono font-bold text-indigo-700 border border-indigo-200 shadow-xs">
                        {subj.code}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {subj.teacherName ? (
                        <div className="flex items-center gap-2 text-slate-800">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 border border-blue-100 text-blue-600 shadow-xs">
                            <User className="h-3.5 w-3.5" />
                          </div>
                          <span className="font-medium">{subj.teacherName}</span>
                        </div>
                      ) : (
                        <span className="text-xs italic text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {subj.teacherEmployeeId ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-mono font-bold text-blue-700 border border-blue-200 ring-1 ring-blue-500/10 shadow-xs">
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                          {subj.teacherEmployeeId}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Printable Report Modal */}
      {stats && (
        <DashboardReportModal
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          reportTitle="Student Academic & Progress Report"
          subtitle={`${stats.profile.name} (${stats.profile.admissionNumber}) • ${data.course.name} — ${data.batch.name}`}
          metrics={[
            { label: 'Attendance (Month)', value: `${stats.attendance.percentage}%` },
            { label: 'Homework Done', value: `${stats.homework.completionRate}%` },
            { label: 'Exam Pass Rate', value: `${stats.assessments.passRate}%` },
            { label: 'Average Marks', value: stats.assessments.averageMarks },
            { label: 'Total Fees', value: formatCurrency(stats.financial.totalAmount) },
            { label: 'Paid Fees', value: formatCurrency(stats.financial.paidAmount) },
            { label: 'Pending Balance', value: formatCurrency(stats.financial.pendingAmount) },
            { label: 'Enrollment Status', value: data.studentStatus },
          ]}
          sections={[
            {
              title: 'Recent Assessment Results',
              columns: ['Assessment', 'Marks', 'Percentage', 'Status'],
              rows: stats.assessments.recentScores.map((s) => [
                s.title,
                `${s.marksObtained} / ${s.maxMarks}`,
                `${s.percentage}%`,
                s.isPassed ? 'PASSED' : 'FAILED',
              ]),
            },
            {
              title: 'Assigned Curriculum Subjects',
              columns: ['Subject', 'Code', 'Faculty', 'Employee ID'],
              rows: data.subjects.map((subj) => [
                subj.name,
                subj.code,
                subj.teacherName || 'Unassigned',
                subj.teacherEmployeeId || '—',
              ]),
            },
          ]}
        />
      )}
    </div>
  );
};

export default StudentDashboard;

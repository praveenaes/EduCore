import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  GraduationCap,
  Layers,
  Building2,
  BookOpen,
  DollarSign,
  TrendingUp,
  Calendar,
  AlertCircle,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  PlusCircle,
  FileCheck,
  Printer,
  RotateCcw,
} from "lucide-react";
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
} from "recharts";
import { getAdminDashboardStatisticsApi } from "../../services/dashboardService";
import type { AdminDashboardData } from "../../types/dashboard";
import { DashboardNotifications } from "../../components/dashboard/DashboardNotifications";
import { DashboardReportModal } from "../../components/dashboard/DashboardReportModal";

const FEE_STATUS_COLORS: Record<string, string> = {
  completed: "#10b981",
  pending: "#f59e0b",
  overdue: "#ef4444",
  refunded: "#8b5cf6",
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [trendMetric, setTrendMetric] = useState<"revenue" | "admissions">("revenue");
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAdminDashboardStatisticsApi();
      setData(res.data.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load dashboard metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
          <p className="text-sm font-medium text-neutral-500">Loading institute metrics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-600">
        <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
        <h3 className="text-lg font-bold">Failed to Load Dashboard</h3>
        <p className="mt-1 text-sm text-red-500">{error || "Something went wrong while fetching data."}</p>
        <button
          onClick={fetchStats}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" /> Try Again
        </button>
      </div>
    );
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);

  const feeChartData = data.financial.statusBreakdown.filter((s) => s.count > 0);

  return (
    <div className="space-y-8 pb-10">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-neutral-900 sm:text-3xl">
            Executive Overview
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Real-time analytics, institutional operations, and financial performance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchStats}
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 shadow-xs hover:bg-neutral-50 transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Data
          </button>
          <button
            onClick={() => setIsReportOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 shadow-xs hover:bg-neutral-50 transition cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-brand-600" />
            Print / Save Report
          </button>
          <button
            onClick={() => navigate("/admin/students")}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-700 transition cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Admit Student
          </button>
        </div>
      </div>

      {/* 1. Overview Counters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          onClick={() => navigate("/admin/students")}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Total Students</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 group-hover:scale-110 transition">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-neutral-900">{data.overview.totalStudents}</span>
            <span className="text-xs font-medium text-emerald-600">
              {data.overview.activeStudents} active
            </span>
          </div>
          <div className="mt-2 flex items-center text-xs text-neutral-500">
            <TrendingUp className="mr-1 h-3.5 w-3.5 text-brand-500" />
            <span>+{data.growth.newAdmissionsLast30Days} in last 30 days</span>
          </div>
        </div>

        <div
          onClick={() => navigate("/admin/teachers")}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Faculty & Staff</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:scale-110 transition">
              <GraduationCap className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-neutral-900">{data.overview.totalTeachers}</span>
            <span className="text-xs font-medium text-emerald-600">
              {data.overview.activeTeachers} active
            </span>
          </div>
          <div className="mt-2 flex items-center text-xs text-neutral-500">
            <ShieldCheck className="mr-1 h-3.5 w-3.5 text-indigo-500" />
            <span>+{data.growth.newTeachersLast30Days} joined in 30 days</span>
          </div>
        </div>

        <div
          onClick={() => navigate("/admin/academics/batches")}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Active Batches</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 group-hover:scale-110 transition">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-neutral-900">{data.overview.totalBatches}</span>
            <span className="text-xs font-medium text-amber-600">
              {data.overview.activeBatches} running
            </span>
          </div>
          <div className="mt-2 flex items-center text-xs text-neutral-500">
            <Clock className="mr-1 h-3.5 w-3.5 text-amber-500" />
            <span>{data.growth.pendingLeavesCount} pending student leaves</span>
          </div>
        </div>

        <div
          onClick={() => navigate("/admin/centers")}
          className="group relative cursor-pointer overflow-hidden rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">Branches / Centers</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 group-hover:scale-110 transition">
              <Building2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-neutral-900">{data.overview.totalCenters}</span>
            <span className="text-xs font-medium text-purple-600">
              {data.overview.totalPrograms} Programs
            </span>
          </div>
          <div className="mt-2 flex items-center text-xs text-neutral-500">
            <BookOpen className="mr-1 h-3.5 w-3.5 text-purple-500" />
            <span>{data.overview.totalCourses} active courses</span>
          </div>
        </div>
      </div>

      {/* 2. Graphical Analytics: Monthly Trends + Fee Breakdown Donut */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-neutral-900">6-Month Performance Trend</h2>
              <p className="text-xs text-neutral-500">
                {trendMetric === "revenue"
                  ? "Monthly fee revenue collected across all portals"
                  : "Monthly new student admissions over the last 6 months"}
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-neutral-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTrendMetric("revenue")}
                className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                  trendMetric === "revenue" ? "bg-white text-brand-700 shadow-xs" : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                Revenue (₹)
              </button>
              <button
                type="button"
                onClick={() => setTrendMetric("admissions")}
                className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                  trendMetric === "admissions" ? "bg-white text-brand-700 shadow-xs" : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                Admissions
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyTrends} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={trendMetric === "revenue" ? "#3a64db" : "#10b981"} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={trendMetric === "revenue" ? "#3a64db" : "#10b981"} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e3ea" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5b6273" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#5b6273" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => (trendMetric === "revenue" ? `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}` : `${v}`)}
                />
                <Tooltip
                  formatter={(value: any) =>
                    trendMetric === "revenue"
                      ? [formatCurrency(Number(value) || 0), "Revenue"]
                      : [Number(value) || 0, "Admissions"]
                  }
                  contentStyle={{ borderRadius: "12px", borderColor: "#e0e3ea", fontSize: "12px" }}
                />
                <Area
                  type="monotone"
                  dataKey={trendMetric}
                  stroke={trendMetric === "revenue" ? "#3a64db" : "#10b981"}
                  strokeWidth={2.5}
                  fill="url(#adminTrendFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Breakdown Donut */}
        <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-neutral-900">Fee Status Breakdown</h2>
              <p className="text-xs text-neutral-500">Assignment count by status</p>
            </div>
            {data.financial.pendingRefundRequests > 0 && (
              <span className="rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
                {data.financial.pendingRefundRequests} refund req
              </span>
            )}
          </div>

          {feeChartData.length === 0 ? (
            <p className="py-16 text-center text-xs text-neutral-400">No fee assignments recorded.</p>
          ) : (
            <div className="h-48 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={feeChartData}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {feeChartData.map((entry) => (
                      <Cell key={entry.status} fill={FEE_STATUS_COLORS[entry.status] || "#64748b"} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any, name: any) => [
                      `${value} records`,
                      String(name).charAt(0).toUpperCase() + String(name).slice(1),
                    ]}
                    contentStyle={{ borderRadius: "12px", borderColor: "#e0e3ea", fontSize: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-neutral-900">{data.financial.collectionRate}%</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Collected</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-3">
            {data.financial.statusBreakdown.map((item) => (
              <div key={item.status} className="flex items-center justify-between rounded-xl bg-neutral-50 px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 capitalize text-neutral-600 font-medium">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: FEE_STATUS_COLORS[item.status] || "#64748b" }}
                  />
                  {item.status}
                </span>
                <span className="font-bold text-neutral-800">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Financial Performance Summary */}
      <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-neutral-900">Fee Revenue & Collection Health</h2>
            <p className="text-xs text-neutral-500">Comprehensive overview of student billing and receivables</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-100">
              Collection Rate: {data.financial.collectionRate}%
            </span>
            <button
              onClick={() => navigate("/admin/fees")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
            >
              Open Fees <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mb-5">
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-neutral-100 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
              style={{ width: `${Math.min(100, data.financial.collectionRate)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4">
            <div className="flex items-center gap-2 text-neutral-500">
              <DollarSign className="h-4 w-4 text-neutral-400" />
              <span className="text-xs font-semibold uppercase tracking-wider">Total Invoiced</span>
            </div>
            <p className="mt-2 text-xl font-black text-neutral-900">{formatCurrency(data.financial.totalAssigned)}</p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Total Collected</span>
            </div>
            <p className="mt-2 text-xl font-black text-emerald-700">{formatCurrency(data.financial.totalCollected)}</p>
            <p className="mt-1 text-xs text-emerald-600 font-medium">{data.financial.completedCount} payments realized</p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
            <div className="flex items-center gap-2 text-amber-700">
              <Clock className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Outstanding</span>
            </div>
            <p className="mt-2 text-xl font-black text-amber-700">{formatCurrency(data.financial.totalPending)}</p>
            <p className="mt-1 text-xs text-amber-600 font-medium">
              {data.financial.pendingCount + data.financial.overdueCount} accounts ({data.financial.overdueCount} overdue)
            </p>
          </div>

          <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4">
            <div className="flex items-center gap-2 text-purple-700">
              <RotateCcw className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Refunded</span>
            </div>
            <p className="mt-2 text-xl font-black text-purple-700">{formatCurrency(data.financial.totalRefunded)}</p>
            <p className="mt-1 text-xs text-purple-600 font-medium">{data.financial.refundedCount} refunds settled</p>
          </div>
        </div>
      </div>

      {/* 4. Center Distribution Chart & Upcoming Assessments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-neutral-900">Branch Distribution</h2>
              <p className="text-xs text-neutral-500">Students & active batches across campuses</p>
            </div>
            <button
              onClick={() => navigate("/admin/centers")}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
            >
              Manage
            </button>
          </div>

          {data.centerDistribution.length === 0 ? (
            <p className="py-12 text-center text-xs text-neutral-400">No centers recorded yet.</p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.centerDistribution} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e3ea" vertical={false} />
                  <XAxis dataKey="centerName" tick={{ fontSize: 11, fill: "#5b6273" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#5b6273" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: "12px", borderColor: "#e0e3ea", fontSize: "12px" }} />
                  <Bar dataKey="studentCount" name="Students" fill="#3a64db" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="batchCount" name="Batches" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-neutral-900">Upcoming Assessments</h2>
              <p className="text-xs text-neutral-500">Scheduled examinations and tests</p>
            </div>
            <button
              onClick={() => navigate("/admin/assessments")}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
            >
              View All
            </button>
          </div>

          {data.upcomingAssessments.length === 0 ? (
            <p className="py-12 text-center text-xs text-neutral-400">No upcoming assessment schedules.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {data.upcomingAssessments.map((sc) => (
                <div key={sc.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <FileCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-neutral-800">{sc.title}</h4>
                      <p className="text-[11px] text-neutral-400">
                        {sc.courseName} • {sc.batchName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 rounded-md bg-neutral-50 px-2 py-0.5 text-[11px] font-semibold text-neutral-600 border border-neutral-200">
                      <Calendar className="h-3 w-3 text-neutral-400" />
                      {sc.examDate ? new Date(sc.examDate).toLocaleDateString() : "TBD"}
                    </div>
                    {sc.startTime && (
                      <p className="mt-0.5 text-[10px] text-neutral-400">
                        {sc.startTime} - {sc.endTime}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 5. Recent Admissions & Latest Notifications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-neutral-900">Recent Student Admissions</h2>
              <p className="text-xs text-neutral-500">Latest enrolled students across the institute</p>
            </div>
            <button
              onClick={() => navigate("/admin/students")}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 cursor-pointer"
            >
              All Students
            </button>
          </div>

          {data.recentAdmissions.length === 0 ? (
            <p className="py-8 text-center text-xs text-neutral-400">No recent students admitted.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-100 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    <th className="pb-3">Student</th>
                    <th className="pb-3">Admission No</th>
                    <th className="pb-3">Assigned Batch</th>
                    <th className="pb-3 text-right">Admitted Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {data.recentAdmissions.map((student) => (
                    <tr key={student.id} className="hover:bg-neutral-50/50 transition">
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-bold uppercase text-xs">
                            {student.name.charAt(0) || "S"}
                          </div>
                          <span className="font-semibold text-neutral-800">{student.name}</span>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-neutral-600">{student.admissionNumber}</td>
                      <td className="py-3">
                        <span className="inline-flex rounded-lg bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
                          {student.batchName}
                        </span>
                      </td>
                      <td className="py-3 text-right text-neutral-400">
                        {new Date(student.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <DashboardNotifications viewAllPath="/admin/notifications" />
      </div>

      {/* Printable Report Modal */}
      <DashboardReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        reportTitle="Institution Executive Report"
        subtitle="Admin Portal Summary — Enrollment, Financial Collection, and Operations"
        metrics={[
          { label: "Total Students", value: `${data.overview.totalStudents} (${data.overview.activeStudents} active)` },
          { label: "Faculty & Staff", value: `${data.overview.totalTeachers} (${data.overview.activeTeachers} active)` },
          { label: "Active Batches", value: `${data.overview.activeBatches} / ${data.overview.totalBatches}` },
          { label: "Centers / Programs", value: `${data.overview.totalCenters} / ${data.overview.totalPrograms}` },
          { label: "Total Invoiced", value: formatCurrency(data.financial.totalAssigned) },
          { label: "Total Collected", value: formatCurrency(data.financial.totalCollected) },
          { label: "Outstanding", value: formatCurrency(data.financial.totalPending) },
          { label: "Collection Rate", value: `${data.financial.collectionRate}%` },
        ]}
        sections={[
          {
            title: "Fee Status Breakdown",
            columns: ["Status", "Assignments", "Total Amount"],
            rows: data.financial.statusBreakdown.map((s) => [
              s.status.toUpperCase(),
              s.count,
              formatCurrency(s.amount),
            ]),
          },
          {
            title: "Branch / Center Distribution",
            columns: ["Center", "Students", "Share", "Batches"],
            rows: data.centerDistribution.map((c) => [
              c.centerName,
              c.studentCount,
              `${c.percentage}%`,
              c.batchCount,
            ]),
          },
          {
            title: "Recent Admissions",
            columns: ["Student Name", "Admission No", "Batch", "Date"],
            rows: data.recentAdmissions.map((s) => [
              s.name,
              s.admissionNumber,
              s.batchName || "Unassigned",
              new Date(s.createdAt).toLocaleDateString(),
            ]),
          },
        ]}
      />
    </div>
  );
};

export default Dashboard;

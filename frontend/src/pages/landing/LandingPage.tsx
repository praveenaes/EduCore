import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  Shield,
  ArrowRight,
  Home,
  Check,
  Calendar,
  Layers,
  MessageSquare,
  BarChart3,
  Bot,
  Bell,
  Wallet,
  FileCheck,
  MapPin,
  Phone,
  Mail,
  Sparkles,
  Clock,
  Award,
} from 'lucide-react';
import { getPublicLandingDataApi } from '../../api/settingsApi';
import type { PublicLandingData } from '../../types/settings';

const COURSE_TOP_BORDERS = [
  'border-t-indigo-500',
  'border-t-emerald-500',
  'border-t-violet-500',
  'border-t-amber-500',
  'border-t-teal-500',
  'border-t-rose-500',
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [landingData, setLandingData] = useState<PublicLandingData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<string>('top');

  useEffect(() => {
    getPublicLandingDataApi()
      .then((res) => {
        if (res?.data) {
          setLandingData(res.data);
        }
      })
      .catch(() => {
        // Keep safe defaults if backend is unreachable on initial render
      })
      .finally(() => setLoading(false));
  }, []);

  const orgName = landingData?.organization.name || 'EduCore';
  const orgLogo = landingData?.organization.logoPath || '';
  const stats = landingData?.stats;
  const attendanceTrend = landingData?.monthlyAttendanceTrend || [];
  const programs = landingData?.programs || [];
  const courses = landingData?.courses || [];
  const centers = landingData?.centers || [];
  const primaryCenter = centers[0];

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navItems = [
    { id: 'mentoring', label: 'Mentoring & AI' },
    { id: 'features', label: 'Features' },
    { id: 'programs', label: 'Programs' },
    { id: 'campuses', label: 'Campuses' },
    { id: 'portals', label: 'Portals' },
  ];

  const formatStat = (value?: number) => {
    if (loading && value === undefined) return '—';
    return (value ?? 0).toLocaleString('en-IN');
  };

  return (
    <div id="top" className="min-h-screen bg-[#f8fafc] dark:bg-zinc-950 text-[#1e293b] dark:text-zinc-100 font-sans">
      {/* ─── HEADER ─── */}
      <header className="sticky top-0 z-50 w-full border-b border-indigo-100/80 dark:border-zinc-800 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div
            onClick={() => scrollToSection('top')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            {orgLogo ? (
              <img
                src={orgLogo}
                alt={`${orgName} logo`}
                className="h-10 w-10 rounded-xl object-cover shadow-sm border border-indigo-100"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-md shadow-indigo-500/25">
                <GraduationCap className="h-6 w-6" />
              </div>
            )}
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-brand-900 to-indigo-700 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent">
              {orgName}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-2 text-xs font-semibold">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`rounded-xl px-3 py-1.5 transition-all duration-200 cursor-pointer border ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30 shadow-2xs font-bold'
                      : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-indigo-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-all duration-200 cursor-pointer border ${
              activeSection === 'top'
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30 shadow-2xs'
                : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-indigo-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-indigo-300'
            }`}
          >
            <Home className="h-4 w-4" />
            <span className="text-xs font-bold">Home</span>
          </button>
        </div>
      </header>

      {/* ─── HERO SECTION ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50/90 via-white to-violet-50/80 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 pt-10 pb-20">
        {/* Ambient Decorative Color Blobs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-400/15 blur-3xl" />
        <div className="pointer-events-none absolute top-20 right-0 h-96 w-96 rounded-full bg-violet-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Content + Portal Login Buttons */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-500/15 dark:to-blue-500/15 border border-indigo-200/80 dark:border-indigo-500/30 px-3.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300 shadow-2xs">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Complete Academic & Mentoring Platform</span>
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.15]">
                  Grow Every Student <br />
                  Smarter with{' '}
                  <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                    {orgName}
                  </span>
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                  An academy management ecosystem empowering student excellence through structured courses, 1-on-1 and group mentoring, 24/7 AI Tutor support, instant alerts, attendance, assessments, and seamless fee billing.
                </p>
              </div>

              {/* Portal Buttons (Kept at Top) */}
              <div className="space-y-3.5">
                {/* Admin Login */}
                <div
                  onClick={() => navigate('/admin/login')}
                  className="group flex items-center justify-between rounded-2xl border border-blue-200/70 bg-white/90 p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-gradient-to-r hover:from-blue-50/70 hover:to-white dark:border-blue-500/30 dark:bg-zinc-900/90 dark:hover:border-blue-400/60 dark:hover:from-blue-500/15 dark:hover:to-zinc-900 hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm shadow-blue-500/25">
                      <Shield className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-zinc-100">Admin Login</h3>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Manage academy operations</p>
                    </div>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs transition-transform group-hover:translate-x-1">
                    <ArrowRight className="h-5 w-5" />
                  </div>
                </div>

                {/* Student Login */}
                <div
                  onClick={() => navigate('/student/login')}
                  className="group flex items-center justify-between rounded-2xl border border-emerald-200/70 bg-white/90 p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-gradient-to-r hover:from-emerald-50/70 hover:to-white dark:border-emerald-500/30 dark:bg-zinc-900/90 dark:hover:border-emerald-400/60 dark:hover:from-emerald-500/15 dark:hover:to-zinc-900 hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/25">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-zinc-100">Student Login</h3>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Access classes, AI tutor, chat & progress</p>
                    </div>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs transition-transform group-hover:translate-x-1">
                    <ArrowRight className="h-5 w-5" />
                  </div>
                </div>

                {/* Teacher Login */}
                <div
                  onClick={() => navigate('/teacher/login')}
                  className="group flex items-center justify-between rounded-2xl border border-purple-200/70 bg-white/90 p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-purple-400 hover:bg-gradient-to-r hover:from-purple-50/70 hover:to-white dark:border-purple-500/30 dark:bg-zinc-900/90 dark:hover:border-purple-400/60 dark:hover:from-purple-500/15 dark:hover:to-zinc-900 hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-sm shadow-purple-500/25">
                      <Users className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-zinc-100">Teacher Login</h3>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">Mentor students, review work & track batches</p>
                    </div>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-600 text-white shadow-xs transition-transform group-hover:translate-x-1">
                    <ArrowRight className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Live Academy Dashboard Preview */}
            <div className="lg:col-span-7 bg-gradient-to-br from-slate-900 via-[#0f172a] to-indigo-950 rounded-[26px] p-5 shadow-2xl shadow-indigo-950/20 border border-indigo-500/20 overflow-hidden relative">
              <div className="flex items-center justify-between border-b border-slate-800/90 pb-4 mb-4">
                <div className="flex items-center gap-2.5">
                  {orgLogo ? (
                    <img src={orgLogo} alt={orgName} className="h-7 w-7 rounded-lg object-cover border border-white/15" />
                  ) : (
                    <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold">
                      {orgName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-bold text-white">{orgName}</span>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 text-xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-300 font-semibold">Live Academy Metrics</span>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-4">
                <div className="hidden md:block md:col-span-1 space-y-1.5 border-r border-slate-800/90 pr-3">
                  <div className="bg-gradient-to-r from-brand-500/25 to-indigo-500/10 border border-brand-400/20 text-brand-300 px-3 py-1.5 rounded-lg text-xs font-semibold">
                    Overview
                  </div>
                  <div className="text-slate-400 px-3 py-1.5 rounded-lg text-xs">Mentoring Chat</div>
                  <div className="text-indigo-300 px-3 py-1.5 rounded-lg text-xs">AI Tutor</div>
                  <div className="text-slate-400 px-3 py-1.5 rounded-lg text-xs">Attendance</div>
                  <div className="text-slate-400 px-3 py-1.5 rounded-lg text-xs">Assessments</div>
                  <div className="text-slate-400 px-3 py-1.5 rounded-lg text-xs">Fees & Receipts</div>
                </div>

                <div className="md:col-span-3 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-800/60 border border-blue-500/20 border-t-2 border-t-blue-400 p-3 rounded-xl">
                      <span className="text-[10px] text-blue-300 font-semibold block uppercase">Active Students</span>
                      <span className="text-lg font-bold text-white block mt-1">{formatStat(stats?.activeStudents)}</span>
                      <span className="text-[10px] text-emerald-400 font-semibold">{formatStat(stats?.activeBatches)} batches</span>
                    </div>
                    <div className="bg-slate-800/60 border border-purple-500/20 border-t-2 border-t-purple-400 p-3 rounded-xl">
                      <span className="text-[10px] text-purple-300 font-semibold block uppercase">Faculty</span>
                      <span className="text-lg font-bold text-white block mt-1">{formatStat(stats?.activeTeachers)}</span>
                      <span className="text-[10px] text-indigo-300 font-semibold">{formatStat(stats?.activeCenters)} campuses</span>
                    </div>
                    <div className="bg-slate-800/60 border border-emerald-500/20 border-t-2 border-t-emerald-400 p-3 rounded-xl">
                      <span className="text-[10px] text-emerald-300 font-semibold block uppercase">Attendance</span>
                      <span className="text-lg font-bold text-white block mt-1">
                        {loading && !stats ? '—' : `${stats?.attendanceRate ?? 0}%`}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-semibold">6-mo avg</span>
                    </div>
                    <div className="bg-slate-800/60 border border-amber-500/20 border-t-2 border-t-amber-400 p-3 rounded-xl">
                      <span className="text-[10px] text-amber-300 font-semibold block uppercase">Assessments</span>
                      <span className="text-lg font-bold text-white block mt-1">{formatStat(stats?.assessmentsConducted)}</span>
                      <span className="text-[10px] text-amber-300 font-semibold">{formatStat(stats?.homeworkAssigned)} homeworks</span>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="bg-slate-800/50 border border-slate-700/80 p-3.5 rounded-xl sm:col-span-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-300 font-bold uppercase">6-Month Attendance Trend</span>
                        <span className="text-[10px] text-cyan-400 font-semibold">Live Data</span>
                      </div>
                      <div className="h-28 w-full flex items-end justify-between gap-2 pt-4">
                        {(attendanceTrend.length > 0
                          ? attendanceTrend
                          : [
                              { month: 'M1', rate: 0 },
                              { month: 'M2', rate: 0 },
                              { month: 'M3', rate: 0 },
                              { month: 'M4', rate: 0 },
                              { month: 'M5', rate: 0 },
                              { month: 'M6', rate: 0 },
                            ]
                        ).map((m, idx) => (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                            <div
                              className={`w-full rounded-t-md transition-all duration-500 ${
                                m.rate > 0
                                  ? 'bg-gradient-to-t from-brand-600 via-indigo-500 to-cyan-400'
                                  : 'bg-slate-800'
                              }`}
                              style={{ height: `${Math.max(12, m.rate)}%` }}
                              title={`${m.month}: ${m.rate}%`}
                            />
                            <span className="text-[9px] text-slate-400">{m.month}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-slate-800/50 border border-slate-700/80 p-3.5 rounded-xl space-y-2">
                      <span className="text-[10px] text-slate-300 font-bold block uppercase">Attendance Rate</span>
                      <div className="flex items-center justify-center h-28">
                        <div className="relative h-20 w-20 rounded-full border-8 border-emerald-400/90 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
                          <span className="text-xs font-bold text-white">
                            {loading && !stats ? '—' : `${stats?.attendanceRate ?? 0}%`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── STUDENT ACADEMIC GROWTH: MENTORING, CHAT, AI TUTOR & REAL-TIME ALERTS ─── */}
      <section id="mentoring" className="bg-gradient-to-b from-white via-indigo-50/35 to-white dark:from-zinc-950 dark:via-zinc-900/60 dark:to-zinc-950 border-t border-indigo-100/70 dark:border-zinc-800 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-500/15 dark:to-purple-500/15 border border-indigo-200 dark:border-indigo-500/30 px-3.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Continuous Student Support
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              Developing Academic Skills in Every Way
            </h2>
            <p className="text-slate-500 dark:text-zinc-400 max-w-2xl mx-auto text-sm">
              Beyond classroom teaching, {orgName} equips students with direct faculty mentoring, group doubt-clearing rooms, 24/7 AI Tutor assistance, and instant real-time notifications.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* 1. One-to-One & Group Mentoring Chat */}
            <div className="rounded-3xl border border-blue-200/80 dark:border-blue-500/25 border-t-4 border-t-blue-500 bg-gradient-to-b from-blue-50/70 via-white to-white dark:from-blue-500/10 dark:via-zinc-900 dark:to-zinc-900 p-7 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md shadow-blue-500/20">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  1-on-1 & Group Mentoring Chat
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Students connect directly with teachers and batchmates via real-time chat for one-to-one mentoring, group doubt-clearing discussions, and coordinating extra remedial classes.
                </p>
                <ul className="space-y-2 pt-1 text-xs text-slate-600 dark:text-zinc-300">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    Direct 1-on-1 teacher-student mentoring
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    Batch study groups & doubt-clearing sessions
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    Quick coordination for additional extra classes
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => navigate('/student/login')}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer"
              >
                Open Student Chat Portal <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 2. 24/7 AI Tutor Assistant */}
            <div className="rounded-3xl border border-indigo-200/90 dark:border-indigo-500/25 border-t-4 border-t-indigo-600 bg-gradient-to-b from-indigo-50/80 via-white to-white dark:from-indigo-500/10 dark:via-zinc-900 dark:to-zinc-900 p-7 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
                    <Bot className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-xs">
                    24/7 Available
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  Always-On AI Tutor Support
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Even when faculty members are offline or after academy hours, students have an integrated AI Tutor inside chat to explain tough concepts, walk through problem steps, and clear doubts immediately.
                </p>
                <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/50 dark:from-zinc-950 dark:to-zinc-900 border border-indigo-100 dark:border-indigo-500/25 p-3.5 space-y-2 text-[11px]">
                  <div className="rounded-lg bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 px-2.5 py-1.5 text-slate-700 dark:text-zinc-200 shadow-2xs">
                    “Can you explain quadratic factorization step by step?”
                  </div>
                  <div className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-1.5 text-white shadow-xs">
                    AI Tutor: Sure! Let’s break down ax² + bx + c = 0 into two simple steps…
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/student/login')}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline cursor-pointer"
              >
                Try AI Tutor in Student Portal <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 3. Real-Time Notifications & Sudden Information */}
            <div className="rounded-3xl border border-amber-200/80 dark:border-amber-500/25 border-t-4 border-t-amber-500 bg-gradient-to-b from-amber-50/70 via-white to-white dark:from-amber-500/10 dark:via-zinc-900 dark:to-zinc-900 p-7 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
                  <Bell className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  Instant Alerts & Announcements
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  For sudden schedule changes, extra classes, exam notices, fee reminders, or leave approvals, {orgName} broadcasts real-time notifications directly to students and faculty.
                </p>
                <ul className="space-y-2 pt-1 text-xs text-slate-600 dark:text-zinc-300">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    Real-time Socket.IO bell alerts & unread badges
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    Targeted by Campus, Course, Batch, or Student
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    Latest announcements pinned on every dashboard
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => scrollToSection('portals')}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 hover:underline cursor-pointer"
              >
                Access Role Portals <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ALL CORE ACADEMY MODULES GRID ─── */}
      <section id="features" className="bg-gradient-to-b from-slate-50 to-blue-50/40 dark:from-zinc-950 dark:to-zinc-900 border-t border-slate-200/70 dark:border-zinc-800 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 space-y-3">
            <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
              All-in-One Suite
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
              Standardized Academy Management Modules
            </h2>
            <p className="text-slate-500 dark:text-zinc-400 max-w-2xl mx-auto text-sm">
              Every workflow implemented inside {orgName} — built to streamline academics, communication, and administration.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-blue-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xs">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Student & Batch Lifecycle</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Structured admissions, auto-generated IDs, multi-center batch allocation, and active status tracking.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-emerald-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Faculty & Curriculum Scope</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Assign subject teachers and batch homeroom leads across programs, courses, levels, and academic years.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-amber-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xs">
                <Calendar className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Attendance & Leave Workflows</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Session-wise daily attendance registers paired with student leave applications, reschedules, and reviews.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-indigo-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-xs">
                <FileCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Homework & Extensions</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Assign tasks with attachments, review student submissions, request redos, and manage extension requests.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-purple-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-xs">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Assessments & Report Cards</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Schedule exams, configure evaluation criteria, publish grades, and print official student report cards.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-teal-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-xs">
                <Wallet className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Fees, Razorpay & Receipts</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Standardized fee assignments, online Razorpay payments, refund tracking, ledger audits, and PDF receipts.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-pink-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-white shadow-xs">
                <Bot className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Mentoring Chat & AI Tutor</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Live 1-on-1 & group doubt-clearing chat plus an always-available AI Tutor for independent learning.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 border-t-4 border-t-cyan-500 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-sky-600 text-white shadow-xs">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-bold text-slate-900 text-sm">Visual Analytics & PDF Reports</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Interactive charts across all three portals with one-click printable institutional and student reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── DYNAMIC PROGRAMS & COURSES CATALOG ─── */}
      <section id="programs" className="bg-white border-t border-slate-200/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
                Academic Catalog
              </span>
              <h2 className="text-3xl font-bold text-slate-900 mt-2">Programs & Courses Offered</h2>
              <p className="text-sm text-slate-500 mt-1">
                Live academic structure currently active at {orgName}.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="rounded-full bg-indigo-50 border border-indigo-200 px-3.5 py-1 text-indigo-700">
                {formatStat(stats?.totalPrograms)} Programs
              </span>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-emerald-700">
                {formatStat(stats?.totalCourses)} Courses
              </span>
            </div>
          </div>

          {programs.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Academic Programs</h3>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {programs.map((prog) => (
                  <div
                    key={prog.id}
                    className="rounded-2xl border border-indigo-100 dark:border-indigo-500/25 border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50/40 via-white to-white dark:from-indigo-500/10 dark:via-zinc-900 dark:to-zinc-900 p-5 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-slate-900">{prog.name}</h4>
                      <span className="rounded-md bg-indigo-100/80 border border-indigo-200 px-2 py-0.5 text-[11px] font-mono font-bold text-indigo-700">
                        {prog.code}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {prog.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Active Courses</h3>
            {courses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-400">
                Courses configured in the admin portal will appear here automatically.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((course, idx) => (
                  <div
                    key={course.id}
                    className={`rounded-2xl border border-slate-200 border-t-4 ${
                      COURSE_TOP_BORDERS[idx % COURSE_TOP_BORDERS.length]
                    } bg-white p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {course.programName && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block mb-0.5">
                              {course.programName}
                            </span>
                          )}
                          <h4 className="font-bold text-slate-900">{course.name}</h4>
                        </div>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700">
                          {course.code}
                        </span>
                      </div>
                      {course.description && (
                        <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">
                          {course.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 font-medium">
                      <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700">
                        <Layers className="h-3.5 w-3.5 text-indigo-500" />
                        {course.levelCount} {course.levelName}
                      </span>
                      {course.durationMonths > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700">
                          <Clock className="h-3.5 w-3.5 text-emerald-500" />
                          {course.durationMonths} months
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── DYNAMIC CAMPUSES / CENTERS SECTION ─── */}
      <section id="campuses" className="bg-gradient-to-b from-teal-50/40 via-slate-50 to-white dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 border-t border-slate-200/70 dark:border-zinc-800 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center rounded-full bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Locations
              </span>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-zinc-100 mt-2">Our Campuses & Learning Centers</h2>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                Active regional centers connected to {orgName}.
              </p>
            </div>
            <span className="self-start sm:self-auto rounded-full bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 px-3.5 py-1 text-xs font-bold text-teal-700 dark:text-teal-300">
              {formatStat(stats?.activeCenters)} Active Centers
            </span>
          </div>

          {centers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white p-8 text-center text-xs text-slate-400">
              Active learning centers added by administration will appear here.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {centers.map((center) => (
                <div
                  key={center.id}
                  className="rounded-2xl border border-teal-100 dark:border-zinc-800 border-t-4 border-t-teal-500 bg-white p-5 shadow-xs hover:shadow-md transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-xs">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-zinc-100 text-sm">{center.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">
                          {[center.city, center.state].filter(Boolean).join(', ') || 'Campus'}
                        </p>
                      </div>
                    </div>
                    <span className="rounded bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 px-2 py-0.5 text-[10px] font-mono font-bold text-teal-700 dark:text-teal-300">
                      {center.code}
                    </span>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 dark:border-zinc-800 space-y-1.5 text-xs text-slate-600 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-teal-500" />
                      <span>{center.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-teal-500" />
                      <span>{center.email}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── ROLE-BASED DASHBOARD LINK CARDS ─── */}
      <section id="portals" className="bg-white border-t border-b border-slate-200/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 space-y-3">
            <h2 className="text-3xl font-bold text-slate-900">Role-Based Portals</h2>
            <p className="text-slate-500 max-w-lg mx-auto text-sm">
              Dedicated workspaces with graphical analytics, mentoring tools, and printable reports for every role.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="bg-gradient-to-b from-blue-50/70 to-white dark:from-blue-500/10 dark:to-zinc-900 p-6 rounded-2xl border border-blue-200/80 dark:border-blue-500/25 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-11 w-11 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl flex items-center justify-center shadow-sm">
                  <Shield className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-zinc-100">Administrator Portal</h4>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Oversee centers, programs, admissions, fee ledgers, Razorpay refunds, broadcasts, and executive PDF reports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/login')}
                className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700 cursor-pointer transition-colors"
              >
                Explore Admin Portal <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="bg-gradient-to-b from-purple-50/70 to-white dark:from-purple-500/10 dark:to-zinc-900 p-6 rounded-2xl border border-purple-200/80 dark:border-purple-500/25 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-11 w-11 bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white rounded-xl flex items-center justify-center shadow-sm">
                  <Users className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-zinc-100">Teacher Portal</h4>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Mark batch attendance, review homework & extensions, approve leaves, mentor via chat, and enter assessment marks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/teacher/login')}
                className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-purple-700 cursor-pointer transition-colors"
              >
                Explore Teacher Portal <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="bg-gradient-to-b from-emerald-50/70 to-white dark:from-emerald-500/10 dark:to-zinc-900 p-6 rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="h-11 w-11 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl flex items-center justify-center shadow-sm">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-slate-900">Student Portal</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Track attendance, submit homework, view report cards, pay fees online, chat with mentors, and ask the 24/7 AI Tutor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/student/login')}
                className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 cursor-pointer transition-colors"
              >
                Explore Student Portal <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── LIVE STATS BANNER ─── */}
      <section className="bg-gradient-to-r from-brand-700 via-indigo-600 to-violet-700 text-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4 text-center">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-5 space-y-1">
              <div className="text-3xl font-extrabold">{formatStat(stats?.activeStudents)}</div>
              <div className="text-xs text-indigo-100 uppercase tracking-wider font-semibold">Active Students</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-5 space-y-1">
              <div className="text-3xl font-extrabold">{formatStat(stats?.totalAttendanceRecords)}</div>
              <div className="text-xs text-indigo-100 uppercase tracking-wider font-semibold">Attendance Logs</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-5 space-y-1">
              <div className="text-3xl font-extrabold">{formatStat(stats?.assessmentsConducted)}</div>
              <div className="text-xs text-indigo-100 uppercase tracking-wider font-semibold">Assessments Scheduled</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-5 space-y-1">
              <div className="text-3xl font-extrabold">{formatStat(stats?.homeworkAssigned)}</div>
              <div className="text-xs text-indigo-100 uppercase tracking-wider font-semibold">Homework Assignments</div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-gradient-to-b from-slate-900 to-slate-950 text-slate-400 py-16 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-white">
              {orgLogo ? (
                <img src={orgLogo} alt={orgName} className="h-8 w-8 rounded-lg object-cover border border-white/15" />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
              )}
              <span className="font-bold text-lg">{orgName}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {orgName} is an integrated academy management platform uniting structured curriculum, faculty mentoring, 24/7 AI tutoring, and institutional operations.
            </p>
          </div>

          <div className="space-y-3">
            <h5 className="font-bold text-white text-sm">Quick Links</h5>
            <ul className="space-y-2 text-xs">
              <li onClick={() => scrollToSection('top')} className="hover:text-indigo-400 cursor-pointer transition-colors">Home</li>
              <li onClick={() => scrollToSection('mentoring')} className="hover:text-indigo-400 cursor-pointer transition-colors">Mentoring & AI Tutor</li>
              <li onClick={() => scrollToSection('features')} className="hover:text-indigo-400 cursor-pointer transition-colors">Modules</li>
              <li onClick={() => scrollToSection('programs')} className="hover:text-indigo-400 cursor-pointer transition-colors">Programs & Courses</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="font-bold text-white text-sm">Portals</h5>
            <ul className="space-y-2 text-xs">
              <li onClick={() => navigate('/admin/login')} className="hover:text-blue-400 cursor-pointer transition-colors">Admin Portal</li>
              <li onClick={() => navigate('/teacher/login')} className="hover:text-purple-400 cursor-pointer transition-colors">Teacher Portal</li>
              <li onClick={() => navigate('/student/login')} className="hover:text-emerald-400 cursor-pointer transition-colors">Student Portal</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="font-bold text-white text-sm">Contact</h5>
            <ul className="space-y-2 text-xs">
              <li>{primaryCenter?.email || 'accounts@educore.com'}</li>
              <li>{primaryCenter?.phone || 'Available via Campus Desk'}</li>
              {primaryCenter && (
                <li className="text-slate-500">
                  {primaryCenter.name} — {[primaryCenter.city, primaryCenter.state].filter(Boolean).join(', ')}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} {orgName}. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;

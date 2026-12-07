"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users, ClipboardList, Award, UserCheck, FileText,
  GraduationCap as TermIcon, FileSpreadsheet, BookOpen,
  TrendingUp, Settings, MessageSquare, ArrowRight,
  Calendar, BarChart3, CheckCircle2, Trophy, Headphones,
  TrendingUp as TrendIcon,
} from "lucide-react";
import { useAppData } from "@/hooks/useAppData";

const AnimatedNumber = ({ value }: { value: number }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (end <= 0) {
      setCurrent(0);
      return;
    }
    const duration = 600;
    const stepTime = Math.max(Math.floor(duration / end), 15);
    const increment = Math.max(1, Math.ceil(end / (duration / stepTime)));
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCurrent(end);
        clearInterval(timer);
      } else {
        setCurrent(start);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  return <span>{current.toLocaleString("en-IN")}</span>;
};

const WelcomeLaptopIllustration = () => (
  <svg
    viewBox="0 0 260 170"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-48 sm:w-56 h-auto shrink-0 select-none"
    aria-hidden="true"
  >
    {/* Soft ambient circle */}
    <circle cx="150" cy="85" r="70" fill="#FFE8D6" opacity="0.55" />

    {/* Potted plant on left */}
    <path d="M58 145 L62 118 L82 118 L86 145 Z" fill="#D97706" opacity="0.85" />
    <ellipse cx="72" cy="118" rx="11" ry="3" fill="#B45309" />
    <path d="M72 118 C72 100 56 92 48 96 C54 106 64 110 72 118 Z" fill="#16A34A" />
    <path d="M72 118 C72 95 72 78 72 72 C64 82 62 98 72 118 Z" fill="#22C55E" />
    <path d="M72 118 C74 100 90 90 96 95 C90 105 80 112 72 118 Z" fill="#15803D" />

    {/* Stacked books */}
    <rect x="92" y="134" width="128" height="12" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
    <rect x="96" y="137" width="120" height="6" rx="2" fill="#F1F5F9" />
    <rect x="98" y="122" width="118" height="12" rx="4" fill="#FB923C" />
    <rect x="104" y="125" width="90" height="3" rx="1.5" fill="#FED7AA" opacity="0.8" />

    {/* Laptop base */}
    <path d="M104 115 L212 115 L224 122 L92 122 Z" fill="#CBD5E1" />
    <rect x="142" y="117" width="32" height="3" rx="1.5" fill="#94A3B8" />

    {/* Laptop screen */}
    <rect x="114" y="42" width="96" height="73" rx="8" fill="#1E293B" />
    <rect x="119" y="47" width="86" height="63" rx="4" fill="#FFFBF7" />

    {/* Crafted Orange Badge inside laptop screen */}
    <rect x="144" y="61" width="36" height="36" rx="10" fill="#F97316" />
    <path
      d="M157 74 C153 77 154 84 162 84 C169 84 170 76 165 73"
      stroke="#FFFFFF"
      strokeWidth="3.2"
      strokeLinecap="round"
      fill="none"
    />
    <circle cx="164" cy="70" r="2.2" fill="#FFFFFF" />
  </svg>
);

const AdminDashboard = () => {
  const router = useRouter();
  const { users, courses, recordedClasses: classes, exams, results, payments } = useAppData();
  const [overviewPeriod, setOverviewPeriod] = useState<"month" | "all">("month");

  const totalStudents = users.filter((u) => u.role === "student").length;
  const totalTeachers = users.filter((u) => u.role === "teacher").length;
  const totalCourses = courses?.length || 0;
  const totalExams = exams?.length || 0;
  const totalClasses = classes?.length || 0;
  const totalResults = (results as any[])?.length || 0;
  const paidCount = (payments || []).filter((p) => p.status === "paid").length;

  const dashboardCards = [
    {
      title: "Attendance",
      description: "Mark daily attendance for your classes",
      icon: UserCheck,
      path: "/admin/timetable",
      gradient: "from-[#eff6ff] to-[#e0edff] border-blue-200/70",
      iconBg: "bg-[#2563eb]",
      waveFill: "#dbeafe",
    },
    {
      title: "Daily Viva (DV)",
      description: "Conduct and manage daily viva assessments",
      icon: FileText,
      path: "/admin/exams",
      gradient: "from-[#fdf2f8] to-[#fce7f3] border-pink-200/70",
      iconBg: "bg-[#db2777]",
      waveFill: "#fbcfe8",
    },
    {
      title: "Unit Test (UT)",
      description: "Create and evaluate unit tests",
      icon: ClipboardList,
      path: "/admin/exams",
      gradient: "from-[#f8fafc] to-[#eef2f6] border-slate-200/80",
      iconBg: "bg-[#475569]",
      waveFill: "#e2e8f0",
    },
    {
      title: "Term Exam (SA)",
      description: "Summative Assessment entry and reports",
      icon: TermIcon,
      path: "/admin/results",
      gradient: "from-[#f5f3ff] to-[#ede9fe] border-purple-200/70",
      iconBg: "bg-[#7c3aed]",
      waveFill: "#ddd6fe",
    },
    {
      title: "FA Entry",
      description: "Formative Assessment marks entry",
      icon: FileSpreadsheet,
      path: "/admin/results",
      gradient: "from-[#ecfeff] to-[#dffaf8] border-cyan-200/70",
      iconBg: "bg-[#0d9488]",
      waveFill: "#ccfbf1",
    },
    {
      title: "Practice Entry",
      description: "Track student practice sessions",
      icon: BookOpen,
      path: "/admin/courses",
      gradient: "from-[#f0fdf4] to-[#dcfce7] border-emerald-200/70",
      iconBg: "bg-[#16a34a]",
      waveFill: "#bbf7d0",
    },
    {
      title: "Student Growth",
      description: "Monitor student growth indicators",
      icon: TrendingUp,
      path: "/admin/growth-meter",
      gradient: "from-[#fef2f2] to-[#fee2e2] border-rose-200/70",
      iconBg: "bg-[#dc2626]",
      waveFill: "#fecaca",
    },
    {
      title: "Parent Controls",
      description: "Monitor messages and parent portal settings",
      icon: MessageSquare,
      path: "/admin/parent-controls",
      gradient: "from-[#fff7ed] to-[#ffedd5] border-orange-200/70",
      iconBg: "bg-[#f97316]",
      waveFill: "#fed7aa",
    },
  ];

  return (
    <DashboardLayout role="admin" title="Admin Portal">
      <div className="space-y-5">
        {/* ─── Top Row: Welcome Banner + 2 Stacked Stat Cards ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Welcome Banner */}
          <Card className="lg:col-span-9 relative overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-r from-[#fff6ee] via-[#ffefe2] to-[#ffe5d0] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Decorative soft curves */}
            <svg
              className="absolute -bottom-10 -left-10 w-72 h-40 text-[#ffd8b8]/45 pointer-events-none"
              viewBox="0 0 300 160"
              fill="currentColor"
            >
              <path d="M0 160 C80 80 180 120 300 40 L300 160 Z" />
            </svg>
            <svg
              className="absolute -top-8 right-10 w-64 h-40 text-[#ffd8b8]/35 pointer-events-none"
              viewBox="0 0 300 160"
              fill="currentColor"
            >
              <circle cx="200" cy="40" r="110" />
            </svg>

            <div className="relative z-10 max-w-md space-y-3 text-center md:text-left">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Welcome back,<br />
                <span className="text-[#f97316]">Admin!</span>
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Manage your portal functions, track progress and keep everything running smoothly.
              </p>
              <div className="pt-1">
                <Button
                  onClick={() => router.push("/admin/courses")}
                  className="rounded-full bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold px-5 h-10 shadow-sm gap-2"
                >
                  Go to Courses
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-center">
              <WelcomeLaptopIllustration />
            </div>
          </Card>

          {/* Right Stacked Stat Cards */}
          <div className="lg:col-span-3 flex flex-col gap-4 justify-between">
            {/* Total Students Card */}
            <Card
              onClick={() => router.push("/admin/students")}
              className="relative overflow-hidden flex-1 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3.5 relative z-10">
                <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold text-slate-900 leading-none">
                    <AnimatedNumber value={totalStudents} />
                  </div>
                  <div className="text-xs font-medium text-slate-500 mt-1">Total Students</div>
                </div>
              </div>
              <span className="relative z-10 inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                {totalTeachers} Tutors
              </span>
              <svg
                className="absolute bottom-0 right-0 w-28 h-12 text-blue-100/80 pointer-events-none"
                viewBox="0 0 120 50"
                fill="currentColor"
              >
                <path d="M0 50 C30 20 55 42 80 22 C100 8 110 18 120 12 L120 50 Z" />
              </svg>
            </Card>

            {/* Upcoming / Video Classes Card */}
            <Card
              onClick={() => router.push("/admin/exams")}
              className="relative overflow-hidden flex-1 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-3.5 relative z-10">
                <div className="h-11 w-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold text-slate-900 leading-none">
                    <AnimatedNumber value={totalExams || totalClasses} />
                  </div>
                  <div className="text-xs font-medium text-slate-500 mt-1">
                    {totalExams ? "Scheduled Exams" : "Video Classes"}
                  </div>
                </div>
              </div>
              <span className="relative z-10 inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                {totalCourses} Courses
              </span>
              <svg
                className="absolute bottom-0 right-0 w-28 h-12 text-purple-100/80 pointer-events-none"
                viewBox="0 0 120 50"
                fill="currentColor"
              >
                <path d="M0 50 C25 32 50 18 75 30 C95 40 108 15 120 10 L120 50 Z" />
              </svg>
            </Card>
          </div>
        </div>

        {/* ─── Middle Section: 8 Pastel Action Cards ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dashboardCards.map((card) => (
            <Card
              key={card.title}
              onClick={() => router.push(card.path)}
              className={`group relative overflow-hidden p-5 rounded-3xl border bg-gradient-to-br ${card.gradient} shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[155px]`}
            >
              {/* Soft decorative right-side circle curve */}
              <svg
                className="absolute -right-6 -bottom-6 w-32 h-32 opacity-45 pointer-events-none"
                viewBox="0 0 120 120"
                fill="none"
              >
                <circle cx="80" cy="80" r="65" fill={card.waveFill} />
              </svg>

              <div className="relative z-10">
                <div
                  className={`h-11 w-11 rounded-2xl ${card.iconBg} text-white flex items-center justify-center shadow-sm mb-4`}
                >
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 tracking-tight">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed pr-6">
                  {card.description}
                </p>
              </div>

              <div className="relative z-10 flex justify-end mt-2">
                <span className="h-7 w-7 rounded-full bg-white/80 group-hover:bg-white flex items-center justify-center text-slate-600 shadow-2xs transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* ─── Compact AST Management Card ─── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card
            onClick={() => router.push("/admin/settings")}
            className="group relative overflow-hidden px-5 py-4 rounded-2xl border border-purple-200/70 bg-gradient-to-r from-[#faf5ff] to-[#f3e8ff] shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <div className="h-10 w-10 rounded-full bg-[#9333ea] text-white flex items-center justify-center shadow-sm shrink-0">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900">AST Management</h3>
                <p className="text-[11px] text-slate-600">Academic system tracking</p>
              </div>
            </div>
            <span className="h-7 w-7 rounded-full bg-white/80 group-hover:bg-white flex items-center justify-center text-slate-600 shrink-0 transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Card>
        </div>

        {/* ─── Bottom Row: Quick Overview + Need Help ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Quick Overview */}
          <Card className="lg:col-span-9 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-slate-600" />
                <h3 className="font-display font-bold text-base text-slate-900">Quick Overview</h3>
              </div>
              <button
                type="button"
                onClick={() => setOverviewPeriod((p) => (p === "month" ? "all" : "month"))}
                className="text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200/70 px-3 py-1.5 rounded-full transition-colors"
              >
                {overviewPeriod === "month" ? "This Month" : "All Time"}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 sm:divide-x sm:divide-slate-200/80">
              <div className="sm:pr-5 flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Users className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="font-display text-xl font-extrabold text-slate-900 leading-none">
                    <AnimatedNumber value={totalStudents} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Active Students</div>
                  <div className="text-[11px] font-semibold text-emerald-600 mt-1 flex items-center gap-0.5">
                    <TrendIcon className="h-3 w-3" /> Enrolled
                  </div>
                </div>
              </div>

              <div className="sm:px-5 flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="font-display text-xl font-extrabold text-slate-900 leading-none">
                    <AnimatedNumber value={totalCourses} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Courses Created</div>
                  <div className="text-[11px] font-semibold text-emerald-600 mt-1 flex items-center gap-0.5">
                    <TrendIcon className="h-3 w-3" /> Active
                  </div>
                </div>
              </div>

              <div className="sm:px-5 flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="font-display text-xl font-extrabold text-slate-900 leading-none">
                    <AnimatedNumber value={totalResults} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Results Entered</div>
                  <div className="text-[11px] font-semibold text-emerald-600 mt-1 flex items-center gap-0.5">
                    <TrendIcon className="h-3 w-3" /> Graded
                  </div>
                </div>
              </div>

              <div className="sm:pl-5 flex items-start gap-3">
                <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Trophy className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="font-display text-xl font-extrabold text-slate-900 leading-none">
                    <AnimatedNumber value={paidCount} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">Paid Invoices</div>
                  <div className="text-[11px] font-semibold text-emerald-600 mt-1 flex items-center gap-0.5">
                    <Award className="h-3 w-3" /> Verified
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Need Help Card */}
          <Card className="lg:col-span-3 relative overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-br from-[#fff5eb] to-[#ffe6d3] p-5 shadow-sm flex flex-col justify-between">
            <svg
              className="absolute -bottom-6 -right-6 w-36 h-24 text-[#ffd7b5]/50 pointer-events-none"
              viewBox="0 0 160 100"
              fill="currentColor"
            >
              <circle cx="110" cy="70" r="65" />
            </svg>

            <div className="relative z-10 flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-white/80 text-[#f97316] flex items-center justify-center shrink-0 shadow-2xs">
                <Headphones className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-slate-900">Need Help?</h4>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Contact your support team for assistance.
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/admin/settings")}
                className="w-full rounded-full bg-white/90 hover:bg-white border-orange-200/80 text-slate-800 font-semibold gap-1.5 shadow-2xs"
              >
                Get Support
                <ArrowRight className="h-3.5 w-3.5 text-[#f97316]" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;

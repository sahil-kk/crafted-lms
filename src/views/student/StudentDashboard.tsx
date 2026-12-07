"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { useAuth } from "@/hooks/useAuth";
import { useAppData, ResultObj, TimetableObj } from "@/hooks/useAppData";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  FileText, TrendingUp, CalendarDays, Clock, BookOpen,
  Trophy, Star, ChevronRight, Megaphone, CreditCard, ArrowRight, BarChart3
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const DAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const WelcomeBooksIllustration = () => (
  <svg
    viewBox="0 0 220 140"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-40 sm:w-48 h-auto shrink-0 select-none"
    aria-hidden="true"
  >
    <circle cx="120" cy="74" r="56" fill="#FFE8D6" opacity="0.55" />
    {/* Sparkles */}
    <path d="M52 54 L55 61 L62 64 L55 67 L52 74 L49 67 L42 64 L49 61 Z" fill="#FDBA74" />
    <path d="M180 34 L182 39 L187 41 L182 43 L180 48 L178 43 L173 41 L178 39 Z" fill="#FDBA74" />
    {/* Stacked Books */}
    <rect x="64" y="108" width="114" height="16" rx="4" fill="#64748B" />
    <rect x="69" y="112" width="102" height="8" rx="2" fill="#F8FAFC" />
    <rect x="70" y="90" width="106" height="16" rx="4" fill="#F97316" />
    <rect x="75" y="94" width="94" height="8" rx="2" fill="#FFF7ED" />
    {/* Graduation Cap */}
    <path d="M84 56 L122 42 L160 56 L122 70 Z" fill="#334155" />
    <path d="M98 62 V77 C98 81 109 84 122 84 C135 84 146 81 146 77 V62" fill="#475569" />
    <line x1="154" y1="58" x2="154" y2="78" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="154" cy="79" r="3" fill="#F59E0B" />
  </svg>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const router = useRouter();
  const { exams, announcements, results, timetables, users, payments } = useAppData();
  const currentStudent = users.find((item) => item.id === user?.id || (user?.studentId && item.studentId === user.studentId) || (user?.email && item.email?.toLowerCase() === user.email.toLowerCase()));

  const validStudentIds = [user?.id, user?.studentId, (user as any)?._id].filter(Boolean).map(String);
  const pendingFees = (payments || []).filter(
    (p) => validStudentIds.includes(String(p.studentId)) && p.status !== "paid"
  );
  const totalPendingAmount = pendingFees.reduce((acc, p) => acc + p.amount, 0);

  const [calDate, setCalDate] = useState<Date | undefined>(new Date());

  // Real data derivations
  const myResults = (results || []).filter((r: ResultObj) => r.studentId === user?.id);
  const avgScore =
    myResults.length > 0
      ? Math.round(
        (myResults.reduce((acc, r) => acc + r.score / (r.maxScore || 100), 0) / myResults.length) * 100
      )
      : null;

  const bestScore =
    myResults.length > 0
      ? Math.max(...myResults.map((r) => Math.round((r.score / (r.maxScore || 100)) * 100)))
      : null;

  const currentStudentId = user?.id || (user as any)?._id || (user as any)?.studentId;
  const myExams = (exams || []).filter((e: any) => {
    if (!e.studentId || e.studentId === "none" || e.studentId === "") return true;
    return e.studentId === currentStudentId || e.studentId === user?.id || e.studentId === (user as any)?.studentId;
  });

  const upcomingExams = myExams
    .filter((e: any) => e.starts_at && new Date(e.starts_at) >= new Date())
    .sort((a: any, b: any) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime())
    .slice(0, 5);

  const myTimetable = (timetables || [])
    .filter((t: TimetableObj) => !t.studentId || t.studentId === user?.id)
    .sort((a: TimetableObj, b: TimetableObj) => {
      const ai = DAY_ORDER.indexOf(a.day);
      const bi = DAY_ORDER.indexOf(b.day);
      return ai - bi;
    });

  const displayName = currentStudent?.full_name || user?.full_name || user?.email?.split("@")[0] || "Student";
  const fullName = displayName;

  // Latest exam marks for display
  const recentMarks = [...myResults].slice(0, 6);

  // Selected date schedule derivation
  const selectedDayName = calDate ? format(calDate, "EEEE") : "";
  const selectedDateStr = calDate ? format(calDate, "yyyy-MM-dd") : "";

  const selectedDayClasses = myTimetable.filter(
    (t: TimetableObj) => t.day?.toLowerCase() === selectedDayName.toLowerCase()
  );

  const selectedDayExams = myExams.filter(
    (e: any) => e.starts_at && format(new Date(e.starts_at), "yyyy-MM-dd") === selectedDateStr
  );

  const hasClassesOnDate = (date: Date) => {
    const dayName = format(date, "EEEE").toLowerCase();
    return myTimetable.some((t: TimetableObj) => t.day?.toLowerCase() === dayName);
  };

  const hasExamsOnDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return myExams.some((e: any) => e.starts_at && format(new Date(e.starts_at), "yyyy-MM-dd") === dateStr);
  };

  return (
    <DashboardLayout role="student">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">

        {/* ── LEFT COLUMN ── */}
        <div className="xl:col-span-8 flex flex-col gap-5 min-w-0">

          {/* Welcome Banner */}
          <Card className="relative overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-r from-[#fff6ee] via-[#ffefe2] to-[#ffe6d2] px-6 sm:px-8 py-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <svg
              className="absolute -bottom-8 -right-4 w-72 h-36 text-[#ffd8b8]/45 pointer-events-none"
              viewBox="0 0 300 140"
              fill="currentColor"
            >
              <path d="M40 140 C110 70 190 110 300 30 L300 140 Z" />
            </svg>

            <div className="relative z-10 space-y-2.5 text-center sm:text-left">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Welcome back,<br />
                <span className="text-[#f97316]">{fullName}!</span>
              </h2>
              <p className="text-sm text-slate-600">
                {upcomingExams.length > 0
                  ? `${upcomingExams.length} upcoming exam${upcomingExams.length > 1 ? "s" : ""} scheduled.`
                  : "Keep going! You're doing great."}
              </p>
              <div className="pt-1">
                <Button
                  onClick={() => router.push("/dashboard/classes")}
                  className="rounded-full bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold px-5 h-9 text-xs sm:text-sm shadow-sm gap-2"
                >
                  View My Courses
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-center">
              <WelcomeBooksIllustration />
            </div>
          </Card>

          {/* Pending Fee Reminder Banner (if any) */}
          {pendingFees.length > 0 && (
            <Card className="p-4 rounded-3xl bg-gradient-to-r from-orange-500/10 via-orange-500/5 to-transparent border-orange-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#f97316] text-white flex items-center justify-center shrink-0">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900">
                    Tuition Fee Due: ₹{totalPendingAmount.toLocaleString("en-IN")}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    You have {pendingFees.length} pending fee invoice{pendingFees.length > 1 ? "s" : ""}. Pay easily online via Razorpay.
                  </p>
                </div>
              </div>
              <Button
                variant="hero"
                size="sm"
                className="rounded-full text-xs shrink-0 gap-1.5 w-full sm:w-auto"
                onClick={() => router.push("/dashboard/payments")}
              >
                Pay Fees Now <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Card>
          )}

          {/* Quick Stats Row */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: "Avg Score", value: avgScore !== null ? `${avgScore}%` : "—", icon: Trophy, bg: "bg-orange-50", color: "text-[#f97316]" },
              { label: "Exams", value: myExams.length, icon: FileText, bg: "bg-indigo-50", color: "text-indigo-600" },
              { label: "Classes", value: myTimetable.length, icon: CalendarDays, bg: "bg-emerald-50", color: "text-emerald-600" },
            ].map((stat) => (
              <Card
                key={stat.label}
                className="min-h-[82px] rounded-2xl p-3.5 sm:p-4 bg-white shadow-xs border border-slate-200/80 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2.5 sm:gap-3.5 text-center sm:text-left"
              >
                <div className={`h-11 w-11 rounded-full ${stat.bg} flex items-center justify-center shrink-0`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-lg sm:text-xl text-slate-900 leading-none truncate">
                    {stat.value}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 mt-1 leading-tight">{stat.label}</div>
                </div>
              </Card>
            ))}
          </div>

          {/* Upcoming Exams */}
          <Card className="rounded-3xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-orange-50 text-[#f97316] flex items-center justify-center">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <h3 className="font-display font-bold text-base text-slate-900">Upcoming Exams</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs font-semibold gap-1 shrink-0 text-[#f97316] hover:bg-orange-50 hover:text-[#ea580c] rounded-full"
                onClick={() => router.push("/dashboard/exams")}
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingExams.length === 0 ? (
                <div className="px-4 sm:px-6 py-10 flex flex-col items-center justify-center text-center gap-2.5">
                  <div className="h-14 w-14 rounded-2xl bg-slate-100 text-slate-300 flex items-center justify-center">
                    <CalendarDays className="h-8 w-8" />
                  </div>
                  <p className="text-sm text-slate-500">No upcoming exams. Relax!</p>
                </div>
              ) : (
                upcomingExams.map((exam: any) => (
                  <div
                    key={exam.id}
                    className="grid grid-cols-12 gap-3 px-4 sm:px-6 py-4 items-center hover:bg-slate-50/80 transition-smooth group cursor-pointer"
                    onClick={() => router.push("/dashboard/exams")}
                  >
                    <div className="col-span-6 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-orange-50 text-[#f97316] flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="font-medium text-sm text-slate-900 truncate">{exam.title}</div>
                    </div>
                    <div className="col-span-3">
                      <Badge variant="secondary" className="text-[10px] capitalize">
                        {exam.description || "Exam"}
                      </Badge>
                    </div>
                    <div className="col-span-3 text-sm text-slate-500 text-right">
                      {exam.starts_at ? format(new Date(exam.starts_at), "MMM d") : "—"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Previous Exam Marks */}
          <Card className="rounded-3xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-orange-50 text-[#f97316] flex items-center justify-center shrink-0">
                  <Star className="h-4.5 w-4.5 fill-[#f97316]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900 leading-tight">Previous Exam Marks</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Your recent assessment results</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push("/dashboard/results")}
                className="h-8 w-8 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors"
                title="View All Results"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            {recentMarks.length === 0 ? (
              <div className="px-5 sm:px-6 pb-5">
                <div className="rounded-2xl bg-slate-50/90 border border-slate-100 px-5 py-6 flex items-center justify-center gap-3 text-center">
                  <BarChart3 className="h-5 w-5 text-slate-300 shrink-0" />
                  <p className="text-sm text-slate-500">
                    No results yet. Your marks will appear here after exams.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Table header */}
                <div className="grid grid-cols-12 gap-2 px-6 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 border-t border-b border-slate-100">
                  <div className="col-span-4">Subject</div>
                  <div className="col-span-3">Type</div>
                  <div className="col-span-2 text-center">Score</div>
                  <div className="col-span-3 text-right">Grade</div>
                </div>
                <div className="divide-y divide-slate-100">
                  {recentMarks.map((r: ResultObj, i) => {
                    const pct = Math.round((r.score / (r.maxScore || 100)) * 100);
                    const gradeColor = pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#ef4444";
                    return (
                      <div key={r.id || i} className="grid grid-cols-12 gap-2 px-6 py-3.5 items-center hover:bg-slate-50/70 transition-smooth">
                        <div className="col-span-4">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-orange-50 text-[#f97316] flex items-center justify-center shrink-0">
                              <BookOpen className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-sm font-medium text-slate-900 truncate">{r.subject}</span>
                          </div>
                        </div>
                        <div className="col-span-3">
                          <span className="text-xs text-slate-500 capitalize">{r.examType || "—"}</span>
                        </div>
                        <div className="col-span-2 text-center">
                          <span className="font-bold text-sm text-[#f97316]">{r.score}</span>
                          <span className="text-xs text-slate-400">/{r.maxScore || 100}</span>
                        </div>
                        <div className="col-span-3 text-right">
                          <span
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
                            style={{ background: gradeColor }}
                          >
                            {r.grade || `${pct}%`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Mini performance chart */}
                <div className="px-6 pt-2 pb-5">
                  <div className="h-24 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={[...myResults].reverse().map((r) => ({
                          name: r.subject || "Exam",
                          pct: Math.round((r.score / (r.maxScore || 100)) * 100),
                        }))}
                        margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="perfGrad2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={9} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={9} tickLine={false} axisLine={false} domain={[0, 100]} unit="%" />
                        <RechartsTooltip
                          contentStyle={{ borderRadius: "8px", border: "1px solid hsl(var(--border))", fontSize: 11 }}
                          formatter={(val: any) => [`${val}%`, "Score"]}
                        />
                        <Area
                          type="monotone" dataKey="pct" stroke="#f97316" strokeWidth={2}
                          fillOpacity={1} fill="url(#perfGrad2)"
                          dot={{ fill: "#f97316", r: 2.5 }} activeDot={{ r: 4.5 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            )}
          </Card>

          {/* Timetable Widget */}
          {myTimetable.length > 0 && (
            <Card className="rounded-3xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
              <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900">My Timetable</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Your weekly class schedule</p>
                </div>
                <CalendarDays className="h-5 w-5 text-[#f97316]" />
              </div>
              <div className="divide-y divide-slate-100">
                {myTimetable.map((t: TimetableObj) => (
                  <div key={t._id || t.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50/70 transition-smooth">
                    <div className="w-20 shrink-0">
                      <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide text-white bg-[#f97316]">
                        {t.day?.slice(0, 3)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 w-20 shrink-0">
                      <Clock className="h-3 w-3" /> {t.time}
                    </div>
                    <div className="flex-1 font-medium text-sm text-slate-900">{t.subject}</div>
                    <div className="text-xs text-slate-500 hidden sm:block">{t.teacher}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}

        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="xl:col-span-4 flex flex-col gap-5 min-w-0">

          {/* Calendar Widget */}
          <Card className="rounded-3xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="p-3">
              <Calendar
                mode="single"
                selected={calDate}
                onSelect={setCalDate}
                className="w-full"
                modifiers={{
                  hasClasses: (date: Date) => hasClassesOnDate(date),
                  hasExams: (date: Date) => hasExamsOnDate(date),
                }}
                modifiersClassNames={{
                  hasClasses: "font-semibold",
                  hasExams: "text-rose-600 font-bold",
                }}
                classNames={{
                  months: "w-full",
                  month: "w-full",
                  caption: "flex justify-between items-center px-3 py-2 mb-1",
                  caption_label: "font-bold text-sm text-slate-900",
                  nav: "flex items-center gap-1",
                  nav_button: "h-7 w-7 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors",
                  nav_button_previous: "",
                  nav_button_next: "",
                  table: "w-full border-collapse",
                  head_row: "flex justify-between mt-1",
                  head_cell: "w-9 font-medium text-[11px] text-center text-slate-400",
                  row: "flex w-full justify-between mt-1",
                  cell: "h-9 w-9 text-center p-0 flex items-center justify-center relative",
                  day: "h-9 w-9 rounded-full hover:bg-[#f97316]/10 hover:text-[#f97316] transition-colors font-medium text-sm flex items-center justify-center",
                  day_selected: "!bg-[#f97316] !text-white font-bold shadow-xs",
                  day_today: "border border-[#f97316] text-[#f97316] font-bold",
                  day_outside: "text-slate-300",
                  day_disabled: "opacity-25",
                } as any}
              />
            </div>

            {/* Daily Schedule Preview under Calendar (shown when sessions exist) */}
            {(selectedDayClasses.length > 0 || selectedDayExams.length > 0) && (
              <div className="border-t border-slate-100 px-4 py-3 bg-slate-50/70">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#f97316]" />
                    {calDate ? format(calDate, "EEE, MMM d") : "Schedule"}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-50 text-[#f97316] font-bold">
                    {selectedDayClasses.length + selectedDayExams.length}{" "}
                    {selectedDayClasses.length + selectedDayExams.length === 1 ? "Session" : "Sessions"}
                  </span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {selectedDayExams.map((exam: any) => (
                    <div key={exam._id || exam.id} className="p-2 rounded-xl bg-rose-50/80 border border-rose-200/70 text-xs">
                      <div className="font-bold text-rose-800 flex items-center justify-between">
                        <span>{exam.title}</span>
                        <span className="text-[10px] text-rose-600 font-semibold">{exam.duration_minutes}m</span>
                      </div>
                      <div className="text-[11px] text-rose-700/80 mt-0.5">{exam.subject} &bull; Scheduled Exam</div>
                    </div>
                  ))}
                  {selectedDayClasses.map((cls: TimetableObj) => (
                    <div key={cls._id || cls.id} className="p-2 rounded-xl bg-orange-50/70 border border-orange-200/60 text-xs">
                      <div className="font-bold text-slate-800 flex items-center justify-between">
                        <span>{cls.subject}</span>
                        <span className="text-[10px] text-[#f97316] font-bold">{cls.time}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">{cls.teacher}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Performance Summary */}
          <Card className="rounded-3xl bg-white p-5 shadow-xs border border-slate-200/80">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-[#f97316]" />
                <h3 className="font-display font-bold text-base text-slate-900">Performance</h3>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#ea580c]">
                {avgScore !== null ? `${avgScore}% Avg` : "No results"}
              </span>
            </div>

            <div className="grid grid-cols-3 divide-x divide-slate-100 text-center">
              <div className="px-2">
                <div className="text-[11px] text-slate-500">Avg Score</div>
                <div className="font-display text-lg font-extrabold text-slate-900 mt-1.5">
                  {avgScore !== null ? `${avgScore}%` : "—"}
                </div>
              </div>
              <div className="px-2">
                <div className="text-[11px] text-slate-500">Exams Taken</div>
                <div className="font-display text-lg font-extrabold text-slate-900 mt-1.5">
                  {myResults.length}
                </div>
              </div>
              <div className="px-2">
                <div className="text-[11px] text-slate-500">Best Score</div>
                <div className="font-display text-lg font-extrabold text-emerald-600 mt-1.5">
                  {bestScore !== null ? `${bestScore}%` : "—"}
                </div>
              </div>
            </div>

            {avgScore !== null && (
              <div className="mt-4">
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 bg-[#f97316]"
                    style={{ width: `${avgScore}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-1 text-right">{avgScore}% overall</div>
              </div>
            )}
          </Card>

          {/* Announcements */}
          {announcements && announcements.length > 0 && (
            <Card className="rounded-3xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-slate-100">
                <h3 className="font-display font-bold text-base text-slate-900">Announcements</h3>
                <Megaphone className="h-4 w-4 text-slate-400" />
              </div>
              <div className="divide-y divide-slate-100">
                {announcements.slice(0, 3).map((ann) => (
                  <div key={ann.id} className="px-5 py-3.5">
                    <div className="font-semibold text-sm text-slate-900 line-clamp-1">{ann.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{ann.body}</div>
                    {ann.created_at && (
                      <div className="text-[10px] text-slate-400 mt-1">
                        {format(new Date(ann.created_at), "MMM d, yyyy")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;

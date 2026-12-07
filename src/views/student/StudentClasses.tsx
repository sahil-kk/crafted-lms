"use client";

import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, ArrowRight, ChevronRight, BookOpen, FileText, ClipboardList,
  Presentation, Video, GraduationCap, Atom, FlaskConical,
  Dna, Calculator, Radio, Eye
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAppData } from "@/hooks/useAppData";

const SUBJECT_THEMES: Record<string, {
  icon: any;
  gradient: string;
  border: string;
  iconBg: string;
  iconRing: string;
  linkColor: string;
  watermarkColor: string;
}> = {
  physics: {
    icon: Atom,
    gradient: "from-[#f5f8ff] to-[#ebf2ff]",
    border: "border-blue-200/70 hover:border-blue-300",
    iconBg: "bg-[#3b82f6]",
    iconRing: "bg-blue-100/80",
    linkColor: "text-[#2563eb]",
    watermarkColor: "text-blue-200/50",
  },
  chemistry: {
    icon: FlaskConical,
    gradient: "from-[#fbf6ff] to-[#f3e8ff]",
    border: "border-purple-200/70 hover:border-purple-300",
    iconBg: "bg-[#9333ea]",
    iconRing: "bg-purple-100/80",
    linkColor: "text-[#9333ea]",
    watermarkColor: "text-purple-200/50",
  },
  biology: {
    icon: Dna,
    gradient: "from-[#f2fdf6] to-[#dcfce7]",
    border: "border-emerald-200/70 hover:border-emerald-300",
    iconBg: "bg-[#22c55e]",
    iconRing: "bg-emerald-100/80",
    linkColor: "text-[#16a34a]",
    watermarkColor: "text-emerald-200/50",
  },
  mathematics: {
    icon: Calculator,
    gradient: "from-[#fff8f1] to-[#ffedd5]",
    border: "border-orange-200/70 hover:border-orange-300",
    iconBg: "bg-[#f97316]",
    iconRing: "bg-orange-100/80",
    linkColor: "text-[#ea580c]",
    watermarkColor: "text-orange-200/55",
  },
};

const DEFAULT_SUBJECT_THEME = {
  icon: Presentation,
  gradient: "from-[#fff8f1] to-[#ffedd5]",
  border: "border-orange-200/70 hover:border-orange-300",
  iconBg: "bg-[#f97316]",
  iconRing: "bg-orange-100/80",
  linkColor: "text-[#ea580c]",
  watermarkColor: "text-orange-200/55",
};

const CoursesHeaderIllustration = () => (
  <svg
    viewBox="0 0 210 110"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="hidden sm:block w-44 h-auto shrink-0 select-none"
    aria-hidden="true"
  >
    <circle cx="115" cy="58" r="48" fill="#FFE8D6" opacity="0.55" />
    {/* Sparkles */}
    <path d="M58 38 L61 45 L68 48 L61 51 L58 58 L55 51 L48 48 L55 45 Z" fill="#FDBA74" />
    <path d="M174 34 L176 38 L180 40 L176 42 L174 46 L172 42 L168 40 L172 38 Z" fill="#FDBA74" />
    {/* Stacked Books */}
    <rect x="64" y="86" width="102" height="14" rx="4" fill="#475569" />
    <rect x="68" y="89" width="90" height="8" rx="2" fill="#F8FAFC" />
    <rect x="70" y="70" width="96" height="15" rx="4" fill="#F97316" />
    <rect x="74" y="73" width="84" height="9" rx="2" fill="#FFF7ED" />
    {/* Graduation Cap */}
    <path d="M84 44 L118 32 L152 44 L118 56 Z" fill="#334155" />
    <path d="M97 49 V62 C97 65 107 68 118 68 C129 68 139 65 139 62 V49" fill="#475569" />
    <line x1="146" y1="46" x2="146" y2="62" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
    <circle cx="146" cy="63" r="2.5" fill="#F59E0B" />
  </svg>
);

const StudentCourses = () => {
  const { user } = useAuth();
  const { users, courses } = useAppData();

  // Retrieve current student profile details
  const currentStudent = useMemo(() => {
    return users.find(
      (u) =>
        u.id === user?.id ||
        (user?.studentId && u.studentId === user.studentId) ||
        (user?.email && u.email?.toLowerCase() === user.email.toLowerCase())
    );
  }, [users, user]);

  const studentDbId = currentStudent?.id || user?.id;
  const classGrade = currentStudent?.course || "10th";
  const assignedSubjects = currentStudent?.assignedCourses || ["Physics", "Chemistry", "Biology", "Mathematics"];

  // Navigation states
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"live" | "notes" | "assignments">("live");

  const classLink = currentStudent?.classLink || user?.classLink || "";

  // Helper to look up assigned 1:1 mentor for a subject
  const getSubjectMentor = (subjectName: string) => {
    if (!currentStudent?.mentorAssignments) return null;
    const assignment = currentStudent.mentorAssignments.find(
      (ma: any) => ma.subject?.toLowerCase().trim() === subjectName.toLowerCase().trim()
    );
    if (!assignment) return null;
    return users.find((u) => u.id === assignment.teacherId || (u as any)._id === assignment.teacherId) || null;
  };

  const currentMentor = activeSubject ? getSubjectMentor(activeSubject) : null;

  // Retrieve course document (prioritizing 1:1 personalized course and merging general chapters)
  const activeCourse = useMemo(() => {
    if (!activeSubject) return undefined;
    const personal = courses.find(
      (c) =>
        c.classGrade === classGrade &&
        c.subject?.toLowerCase().trim() === activeSubject.toLowerCase().trim() &&
        (c.studentId === studentDbId ||
          (c as any).studentId?._id === studentDbId ||
          (user?.studentId && c.studentId === user?.studentId))
    );
    const general = courses.find(
      (c) =>
        c.classGrade === classGrade &&
        c.subject?.toLowerCase().trim() === activeSubject.toLowerCase().trim() &&
        !c.studentId
    );

    if (personal && (!general || !general.chapters || general.chapters.length === 0)) {
      return personal;
    }
    if (!personal && general) {
      return general;
    }
    if (personal && general) {
      const mergedChapters = [...(general.chapters || [])];
      for (const pCh of personal.chapters || []) {
        const existingIdx = mergedChapters.findIndex(
          (gc: any) =>
            (gc._id && pCh._id && gc._id === pCh._id) ||
            gc.title?.toLowerCase().trim() === pCh.title?.toLowerCase().trim()
        );
        if (existingIdx >= 0) {
          const gc = mergedChapters[existingIdx];
          mergedChapters[existingIdx] = {
            ...gc,
            notes: [...(gc.notes || []), ...(pCh.notes || [])],
            assignments: [...(gc.assignments || []), ...(pCh.assignments || [])],
          };
        } else {
          mergedChapters.push(pCh);
        }
      }
      return {
        ...personal,
        chapters: mergedChapters,
      };
    }
    return personal || general;
  }, [courses, activeSubject, classGrade, studentDbId, user?.studentId]);

  const activeChapter = activeCourse?.chapters?.find(
    (ch) => (ch._id || ch.id) === activeChapterId
  );

  // Helper to open PDF
  const openFile = (fileUrl: string) => {
    const fullUrl = fileUrl.startsWith("http")
      ? fileUrl
      : `${(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api").replace("/api", "")}/uploads/${fileUrl}`;
    window.open(fullUrl, "_blank");
  };

  return (
    <DashboardLayout role="student">
      {/* ─── LEVEL 1: List Assigned Subjects ─── */}
      {!activeSubject && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
                My Courses
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Access your assigned study materials, notes, and assignments
              </p>
            </div>
            <CoursesHeaderIllustration />
          </div>

          <Card className="relative overflow-hidden rounded-3xl border border-orange-200/70 bg-gradient-to-r from-[#fff6ee] via-[#ffefe2] to-[#ffe6d2] p-6 sm:p-7 shadow-sm">
            <svg
              className="absolute right-0 bottom-0 w-72 h-32 text-[#ffd8b8]/45 pointer-events-none"
              viewBox="0 0 300 120"
              fill="currentColor"
            >
              <path d="M40 120 C110 60 190 95 300 20 L300 120 Z" />
            </svg>
            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <div className="hidden sm:flex h-14 w-14 rounded-full bg-orange-100/90 border border-orange-200/80 items-center justify-center text-[#f97316] shrink-0">
                  <Radio className="h-6 w-6" />
                </div>
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-orange-100 text-[#ea580c] text-xs font-semibold">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f97316] animate-pulse" />
                    Live Interactive Session
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                    {classGrade} Online Live Class
                  </h3>
                  <p className="text-sm text-slate-600 max-w-lg">
                    Access your live interactive lecture room. Click the button to join your session.
                  </p>
                </div>
              </div>

              {classLink ? (
                <Button
                  size="lg"
                  onClick={() => window.open(classLink.startsWith("http") ? classLink : `https://${classLink}`, "_blank", "noopener,noreferrer")}
                  className="rounded-full bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold px-6 shadow-md shadow-orange-500/20 gap-2 shrink-0 w-full sm:w-auto"
                >
                  <Video className="h-4.5 w-4.5" /> Join Live Class Now
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <div className="px-4 py-3 bg-white/75 border border-dashed border-orange-200 rounded-2xl text-center sm:text-left w-full sm:w-auto shrink-0">
                  <p className="text-xs text-slate-500 font-medium">
                    No live class link available right now.
                  </p>
                </div>
              )}
            </div>
          </Card>

          <div className="grid sm:grid-cols-2 gap-5">
            {assignedSubjects.map((sub) => {
              const personalCourse = courses.find(
                (c) =>
                  c.classGrade === classGrade &&
                  c.subject?.toLowerCase().trim() === sub.toLowerCase().trim() &&
                  (c.studentId === studentDbId || (c as any).studentId?._id === studentDbId)
              );
              const generalCourse = courses.find(
                (c) => c.classGrade === classGrade && c.subject?.toLowerCase().trim() === sub.toLowerCase().trim() && !c.studentId
              );
              const chaptersCount = (personalCourse?.chapters?.length || 0) + (generalCourse?.chapters?.length || 0);
              const mentor = getSubjectMentor(sub);
              const theme = SUBJECT_THEMES[sub.toLowerCase().trim()] || DEFAULT_SUBJECT_THEME;
              const SubjectIcon = theme.icon;

              return (
                <Card
                  key={sub}
                  className={`group relative overflow-hidden p-6 rounded-3xl cursor-pointer border bg-gradient-to-br ${theme.gradient} ${theme.border} shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[148px]`}
                  onClick={() => setActiveSubject(sub)}
                >
                  {/* Subtle decorative watermark icon */}
                  <SubjectIcon
                    className={`absolute right-4 top-4 h-24 w-24 ${theme.watermarkColor} pointer-events-none transition-transform duration-300 group-hover:scale-105`}
                    strokeWidth={1.3}
                  />

                  <div className="relative z-10 flex items-center gap-4">
                    <div className={`h-14 w-14 rounded-full ${theme.iconRing} flex items-center justify-center shrink-0`}>
                      <div className={`h-10 w-10 rounded-full ${theme.iconBg} text-white flex items-center justify-center shadow-xs`}>
                        <SubjectIcon className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-900">{sub}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {chaptersCount} {chaptersCount === 1 ? "chapter" : "chapters"} available
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-3 mt-5">
                    {mentor ? (
                      <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-white/80 px-3 py-1 rounded-full border border-slate-200/70 max-w-[65%]">
                        <Eye className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">
                          Mentor: <strong className="text-slate-800">{mentor.full_name || mentor.email}</strong>
                        </span>
                      </div>
                    ) : (
                      <span />
                    )}

                    <div className={`flex items-center gap-1 text-xs font-semibold ${theme.linkColor} shrink-0 ml-auto`}>
                      View Course
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── LEVEL 2: List Chapters in Subject ─── */}
      {activeSubject && !activeChapterId && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setActiveSubject(null)} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back to Courses
            </Button>
            <span className="text-sm font-semibold text-muted-foreground font-mono">
              My Courses / {activeSubject}
            </span>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold">{activeSubject}</h2>
            <p className="text-muted-foreground mt-1">Select a chapter to access files</p>
          </div>

          {currentMentor && (
            <div className="flex items-center justify-between p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl max-w-3xl">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
                  <GraduationCap className="h-5 w-5 text-[#f97316]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#f97316]">1:1 Subject Mentor</span>
                    <Badge variant="outline" className="text-[10px] bg-background border-orange-500/30 text-foreground">
                      {activeSubject}
                    </Badge>
                  </div>
                  <h4 className="font-display font-bold text-base text-foreground mt-0.5">
                    {currentMentor.full_name || currentMentor.email}
                  </h4>
                </div>
              </div>
              {currentMentor.phone && (
                <div className="text-right hidden sm:block">
                  <span className="text-[11px] text-muted-foreground block">Mentor Phone</span>
                  <span className="text-xs font-semibold font-mono text-foreground">{currentMentor.phone}</span>
                </div>
              )}
            </div>
          )}

          <Card className="p-6 sm:p-8 shadow-card border-border/60 bg-gradient-to-br from-white via-orange-500/[0.02] to-orange-500/[0.05] max-w-3xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-[#f97316] text-xs font-semibold">
                  <span className="h-2 w-2 rounded-full bg-[#f97316] animate-pulse" />
                  Live Interactive Session
                </div>
                <h3 className="font-display text-xl font-bold text-foreground">
                  {activeSubject} Live Class
                </h3>
                <p className="text-sm text-muted-foreground max-w-lg">
                  Access your live interactive lecture. Click the button to join the session.
                </p>
              </div>

              {classLink ? (
                <Button
                  size="lg"
                  onClick={() => window.open(classLink.startsWith("http") ? classLink : `https://${classLink}`, "_blank", "noopener,noreferrer")}
                  className="bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold shadow-md shadow-orange-500/20 gap-2 shrink-0 w-full sm:w-auto"
                >
                  <Video className="h-5 w-5" /> Join Live Class Now
                </Button>
              ) : (
                <div className="p-4 bg-muted/40 border border-dashed border-border rounded-xl text-center sm:text-left w-full sm:w-auto shrink-0">
                  <p className="text-xs text-muted-foreground font-medium">
                    No live class link available right now.
                  </p>
                </div>
              )}
            </div>
          </Card>

          <div className="max-w-3xl space-y-3">
            {!activeCourse?.chapters || activeCourse.chapters.length === 0 ? (
              <Card className="p-12 text-center shadow-card border-border/60">
                <BookOpen className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No chapters have been uploaded for this course yet.</p>
              </Card>
            ) : (
              activeCourse.chapters.map((ch) => {
                const chapterId = ch._id || ch.id;
                return (
                  <Card 
                    key={chapterId}
                    className="p-4 border border-border/60 hover:border-[#f97316]/40 transition-smooth flex items-center justify-between gap-4 cursor-pointer"
                    onClick={() => setActiveChapterId(chapterId || null)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-orange-550/10 flex items-center justify-center shrink-0">
                        <BookOpen className="h-4.5 w-4.5 text-[#f97316]" />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-sm text-foreground">{ch.title}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {ch.notes?.length || 0} notes • {ch.assignments?.length || 0} assignments available
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ─── LEVEL 3: View Notes and Assignments ─── */}
      {activeSubject && activeChapterId && activeChapter && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setActiveChapterId(null)} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back to Chapters
            </Button>
            <span className="text-sm font-semibold text-muted-foreground font-mono truncate">
              {activeSubject} / {activeChapter.title}
            </span>
          </div>

          <div className="max-w-3xl space-y-4">
            <div className="flex gap-2 border-b border-border">
              <button
                className={`pb-2.5 px-4 text-sm font-semibold transition-all border-b-2 leading-none flex items-center gap-2 ${
                  activeTab === "live"
                    ? "border-[#f97316] text-[#f97316]"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab("live")}
              >
                <Video className="h-4 w-4" /> Live Classes
              </button>
              <button
                className={`pb-2.5 px-4 text-sm font-semibold transition-all border-b-2 leading-none flex items-center gap-2 ${
                  activeTab === "notes"
                    ? "border-[#f97316] text-[#f97316]"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab("notes")}
              >
                <FileText className="h-4 w-4" /> Notes ({activeChapter.notes?.length || 0})
              </button>
              <button
                className={`pb-2.5 px-4 text-sm font-semibold transition-all border-b-2 leading-none flex items-center gap-2 ${
                  activeTab === "assignments"
                    ? "border-[#f97316] text-[#f97316]"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab("assignments")}
              >
                <ClipboardList className="h-4 w-4" /> Assignments ({activeChapter.assignments?.length || 0})
              </button>
            </div>

            {activeTab === "live" ? (
              <Card className="p-6 sm:p-8 shadow-card border-border/60 bg-gradient-to-br from-white via-orange-500/[0.02] to-orange-500/[0.05]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-[#f97316] text-xs font-semibold">
                      <span className="h-2 w-2 rounded-full bg-[#f97316] animate-pulse" />
                      Live Interactive Session
                    </div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      {activeSubject} - {activeChapter.title}
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-lg">
                      Access your live interactive lecture. Click the button to join the session.
                    </p>
                  </div>

                  {classLink ? (
                    <Button
                      size="lg"
                      onClick={() => window.open(classLink.startsWith("http") ? classLink : `https://${classLink}`, "_blank", "noopener,noreferrer")}
                      className="bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold shadow-md shadow-orange-500/20 gap-2 shrink-0 w-full sm:w-auto"
                    >
                      <Video className="h-5 w-5" /> Join Live Class Now
                    </Button>
                  ) : (
                    <div className="p-4 bg-muted/40 border border-dashed border-border rounded-xl text-center sm:text-left w-full sm:w-auto shrink-0">
                      <p className="text-xs text-muted-foreground font-medium">
                        No live class link available right now.
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            ) : activeTab === "notes" ? (
              <div className="space-y-3">
                {!activeChapter.notes || activeChapter.notes.length === 0 ? (
                  <Card className="p-12 text-center shadow-card border-border/60">
                    <FileText className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No notes have been uploaded for this chapter yet.</p>
                  </Card>
                ) : (
                  activeChapter.notes.map((note: any) => (
                    <Card 
                      key={note._id || note.id}
                      className="p-4 border border-border/60 hover:border-muted-foreground/20 transition-smooth flex items-center justify-between gap-4 cursor-pointer"
                      onClick={() => openFile(note.fileUrl)}
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-red-500 shrink-0" />
                        <span className="font-semibold text-sm text-foreground">{note.title}</span>
                      </div>
                      <span className="text-xs text-muted-foreground font-mono">Open PDF</span>
                    </Card>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {!activeChapter.assignments || activeChapter.assignments.length === 0 ? (
                  <Card className="p-12 text-center shadow-card border-border/60">
                    <ClipboardList className="h-10 w-10 text-muted-foreground/50 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No assignments have been uploaded for this chapter yet.</p>
                  </Card>
                ) : (
                  activeChapter.assignments.map((ass: any) => (
                    <Card 
                      key={ass._id || ass.id}
                      className="p-4 border border-border/60 hover:border-muted-foreground/20 transition-smooth flex items-center justify-between gap-4 cursor-pointer"
                      onClick={() => openFile(ass.fileUrl)}
                    >
                      <div className="flex items-center gap-3">
                        <ClipboardList className="h-5 w-5 text-indigo-500 shrink-0" />
                        <span className="font-semibold text-sm text-foreground">{ass.title}</span>
                      </div>
                      <span className="text-xs text-muted-foreground font-mono">Open PDF</span>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentCourses;

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAuth, escapeRegex } from "@/lib/auth";
import { getTeacherScope } from "@/lib/mentorSync";
import { Student } from "@/models/Student";
import { User } from "@/models/User";
import { Course } from "@/models/Course";
import { Announcement } from "@/models/Announcement";
import { Exam } from "@/models/Exam";
import { RecordedClass } from "@/models/RecordedClass";
import { Result } from "@/models/Result";
import { Timetable } from "@/models/Timetable";
import { Payment } from "@/models/Payment";
import { RateCard } from "@/models/RateCard";
import { serverCache } from "@/lib/cache";

export async function GET(req: NextRequest) {
  try {
    const authResult = requireAuth(req);
    if (authResult.error) {
      return authResult.error;
    }

    const { user } = authResult;

    // Check server memory cache for this user/role
    const cacheKey = `bootstrap_${user.id}_${user.role}`;
    const cachedData = serverCache.get<any>(cacheKey);
    if (cachedData) {
      return NextResponse.json(cachedData, {
        headers: {
          "X-Cache": "HIT",
          "Cache-Control": "private, no-cache, must-revalidate",
        },
      });
    }

    await connectDB();

    const isAdmin = user.role === "admin";
    let studentQuery: any = {};
    let examQuery: any = {};
    let resultQuery: any = {};
    let courseQuery: any = {};
    let announcementQuery: any = {};
    let parentsPromise: Promise<any> = Promise.resolve([]);
    let paymentsPromise: Promise<any> = Promise.resolve([]);
    let rateCardsPromise: Promise<any> = Promise.resolve([]);

    if (isAdmin) {
      parentsPromise = User.find({ role: "parent" })
        .populate("linkedStudentId")
        .select("-password")
        .sort({ createdAt: -1 })
        .lean();
      paymentsPromise = Payment.find().sort({ dueDate: -1 }).lean();
      rateCardsPromise = RateCard.find({ effectiveTo: null }).lean();
    } else if (user.role === "teacher") {
      const scope = await getTeacherScope(user.id);
      const subjectRegex = new RegExp(`^${escapeRegex(scope.subject)}$`, "i");

      studentQuery = { _id: { $in: scope.assignedStudentObjectIds } };
      examQuery = {
        subject: { $regex: subjectRegex },
        $or: [
          { studentId: null },
          { studentId: { $exists: false } },
          { studentId: "" },
          { studentId: { $in: scope.allStudentIdentifiers } },
        ],
      };
      resultQuery = scope.allStudentIdentifiers.length > 0 ? {
        subject: { $regex: subjectRegex },
        studentId: { $in: scope.allStudentIdentifiers },
      } : { _id: null }; // empty if no students assigned
      courseQuery = {
        subject: { $regex: subjectRegex },
        $or: [
          { studentId: null },
          { studentId: { $in: scope.assignedStudentObjectIds } },
        ],
      };
      announcementQuery = {
        $or: [
          { is_global: true, studentId: null, studentIds: { $size: 0 } },
          { is_global: true, studentId: { $in: [null, ""] } },
          { is_global: { $ne: false }, studentId: null, studentIds: { $size: 0 } },
          { is_global: { $ne: false }, studentId: { $in: [null, ""] } },
          { authorId: user.id },
          ...(scope.allStudentIdentifiers.length > 0
            ? [
                { studentId: { $in: scope.allStudentIdentifiers } },
                { studentIds: { $in: scope.allStudentIdentifiers } },
              ]
            : []),
        ],
      };
    } else if (user.role === "student") {
      const studentIds = [user.id, user.studentId].filter((id): id is string => Boolean(id));
      let studentDoc: any = null;
      try {
        studentDoc = await Student.findOne({
          $or: [{ _id: user.id }, { studentId: user.studentId || user.id }],
        }).lean();
        if (studentDoc) {
          if (studentDoc._id) studentIds.push(studentDoc._id.toString());
          if (studentDoc.studentId) studentIds.push(studentDoc.studentId);
        }
      } catch {}
      const uniqueStudentIds = Array.from(new Set(studentIds));
      if (studentDoc?._id) {
        studentQuery = { _id: studentDoc._id };
      } else {
        studentQuery = { studentId: { $in: uniqueStudentIds } };
      }
      paymentsPromise = Payment.find({ studentId: { $in: uniqueStudentIds } })
        .sort({ dueDate: -1 })
        .lean();
      resultQuery = { studentId: { $in: uniqueStudentIds } };
      announcementQuery = {
        $or: [
          { is_global: true, studentId: null, studentIds: { $size: 0 } },
          { is_global: true, studentId: { $in: [null, ""] } },
          { is_global: { $ne: false }, studentId: null, studentIds: { $size: 0 } },
          { is_global: { $ne: false }, studentId: { $in: [null, ""] } },
          { studentId: { $in: uniqueStudentIds } },
          { studentIds: { $in: uniqueStudentIds } },
        ],
      };
    } else if (user.role === "parent") {
      const studentIds: string[] = [];
      if (user.studentId) studentIds.push(String(user.studentId));
      let linkedStudentIdObj: any = null;
      try {
        const parentUser = await User.findById(user.id).select("linkedStudentId").lean();
        if (parentUser?.linkedStudentId) {
          linkedStudentIdObj = parentUser.linkedStudentId;
          studentIds.push(parentUser.linkedStudentId.toString());
          const linkedStudent = await Student.findById(parentUser.linkedStudentId).select("studentId").lean();
          if (linkedStudent) {
            if (linkedStudent.studentId) studentIds.push(linkedStudent.studentId);
            if (linkedStudent._id) studentIds.push(linkedStudent._id.toString());
          }
        }
      } catch {}
      const uniqueStudentIds = Array.from(new Set(studentIds));
      studentQuery = linkedStudentIdObj
        ? { _id: linkedStudentIdObj }
        : { studentId: { $in: uniqueStudentIds } };
      paymentsPromise = Payment.find({ studentId: { $in: uniqueStudentIds } })
        .sort({ dueDate: -1 })
        .lean();
      resultQuery = { studentId: { $in: uniqueStudentIds } };
      announcementQuery = {
        $or: [
          { is_global: true, studentId: null, studentIds: { $size: 0 } },
          { is_global: true, studentId: { $in: [null, ""] } },
          { is_global: { $ne: false }, studentId: null, studentIds: { $size: 0 } },
          { is_global: { $ne: false }, studentId: { $in: [null, ""] } },
          { studentId: { $in: uniqueStudentIds } },
          { studentIds: { $in: uniqueStudentIds } },
        ],
      };
    }

    const [students, rawTeachers, parents, courses, announcements, exams, classes, results, timetables, payments, activeRateCards] =
      await Promise.all([
        Student.find(studentQuery).sort({ createdAt: -1 }).select("-password").lean(),
        User.find({ role: "teacher" }).select("-password").sort({ createdAt: -1 }).lean(),
        parentsPromise,
        Course.find(courseQuery).sort({ classGrade: 1, subject: 1 }).lean(),
        Announcement.find(announcementQuery).sort({ createdAt: -1 }).lean(),
        Exam.find(examQuery).sort({ createdAt: -1 }).lean(),
        RecordedClass.find().populate("course_id").sort({ createdAt: -1 }).lean(),
        Result.find(resultQuery).sort({ date: -1 }).lean(),
        Timetable.find().lean(),
        paymentsPromise,
        rateCardsPromise,
      ]);

    const rateMap = new Map(activeRateCards.map((rc: any) => [rc.teacherId.toString(), rc.ratePerSession]));
    const teachers = rawTeachers.map((t: any) => ({
      ...t,
      ratePerSession: rateMap.get(t._id.toString()) ?? null,
    }));

    const responsePayload = {
      students,
      teachers,
      parents,
      courses,
      announcements,
      exams,
      classes,
      results,
      timetables,
      payments,
    };

    // Store in server memory cache for 30s
    serverCache.set(cacheKey, responsePayload, 30, ["bootstrap", `bootstrap_${user.role}`]);

    return NextResponse.json(responsePayload, {
      headers: {
        "X-Cache": "MISS",
        "Cache-Control": "private, no-cache, must-revalidate",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message || "Server error" }, { status: 500 });
  }
}

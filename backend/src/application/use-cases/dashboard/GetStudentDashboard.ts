import { injectable } from "inversify";
import { IGetStudentDashboardUseCase } from "@/application/ports/use-cases/dashboard/IGetStudentDashboardUseCase";
import { StudentDashboardStatisticsDTO } from "@/application/dto/dashboard/dashboardDtos";
import { StudentModel } from "@/infra/db/models/StudentModel";
import { AttendanceModel } from "@/infra/db/models/AttendanceModel";
import { LeaveRequestModel } from "@/infra/db/models/LeaveRequestModel";
import { HomeworkModel } from "@/infra/db/models/HomeworkModel";
import { AssessmentResultModel } from "@/infra/db/models/AssessmentResultModel";
import { AssessmentScheduleModel } from "@/infra/db/models/AssessmentScheduleModel";
import { FeeAssignmentModel } from "@/infra/db/models/FeeAssignmentModel";
import { NotFoundError } from "@/shared/errors/AppError";

@injectable()
export class GetStudentDashboard implements IGetStudentDashboardUseCase {
  async execute(userId: string): Promise<StudentDashboardStatisticsDTO> {
    const student = await StudentModel.findOne({ userId, isDeleted: false })
      .populate("batchId", "name")
      .lean();
    if (!student) {
      throw new NotFoundError("Student profile not found.");
    }

    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sixMonthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const populatedBatch = student.batchId as { _id?: unknown; name?: string } | null;
    const batchObjectId = populatedBatch?._id || student.batchId;

    const [
      attendanceRecords,
      leaves,
      homeworks,
      results,
      upcomingCount,
      fees,
    ] = await Promise.all([
      AttendanceModel.find({
        studentId: student._id,
        isDeleted: false,
        date: { $gte: sixMonthsStart },
      }).lean(),
      LeaveRequestModel.find({
        studentId: student._id,
        isDeleted: false,
      })
        .select("status appliedAt")
        .lean(),
      HomeworkModel.find({
        batchId: batchObjectId,
        isDeleted: false,
        isActive: true,
      })
        .select("submissions createdAt")
        .lean(),
      AssessmentResultModel.find({
        studentId: student._id,
        isDeleted: false,
      })
        .sort({ createdAt: -1 })
        .populate("assessmentId", "name")
        .populate("criteriaId", "name maxMarks")
        .lean(),
      AssessmentScheduleModel.countDocuments({
        batchId: batchObjectId,
        isDeleted: false,
        examDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      }),
      FeeAssignmentModel.find({
        studentId: student._id,
        isDeleted: false,
      })
        .select("amount status dueDate refundStatus")
        .lean(),
    ]);

    // Attendance calculation
    let presentDays = 0;
    let partialDays = 0;
    let absentDays = 0;
    let attendanceLast30Days = 0;

    const monthBuckets: Array<{ key: string; month: string; present: number; partial: number; total: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthBuckets.push({
        key,
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        present: 0,
        partial: 0,
        total: 0,
      });
    }
    const bucketMap = new Map(monthBuckets.map((b) => [b.key, b]));

    for (const rec of attendanceRecords) {
      const recDate = new Date(rec.date);
      if (recDate >= thirtyDaysAgo) attendanceLast30Days++;

      const key = `${recDate.getFullYear()}-${String(recDate.getMonth() + 1).padStart(2, "0")}`;
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.total++;
        if (rec.firstHalf === "present" && rec.secondHalf === "present") bucket.present++;
        else if (rec.firstHalf !== "absent" || rec.secondHalf !== "absent") bucket.partial++;
      }

      if (recDate >= monthStart) {
        if (rec.firstHalf === "present" && rec.secondHalf === "present") presentDays++;
        else if (rec.firstHalf === "absent" && rec.secondHalf === "absent") absentDays++;
        else partialDays++;
      }
    }

    const currentMonthDays = presentDays + partialDays + absentDays;
    const attendancePct =
      currentMonthDays > 0
        ? Math.round(((presentDays + partialDays * 0.5) / currentMonthDays) * 100)
        : 0;

    // Homework counts
    let hwPending = 0;
    let hwSubmitted = 0;
    let hwVerified = 0;
    let hwRedo = 0;
    let hwLate = 0;
    let hwLast30 = 0;
    const studentIdStr = student._id.toString();

    for (const hw of homeworks) {
      if (hw.createdAt && new Date(hw.createdAt) >= thirtyDaysAgo) hwLast30++;
      const sub = (hw.submissions || []).find((s) => s.studentId?.toString() === studentIdStr);
      const st = sub?.status || "pending";
      if (st === "submitted") hwSubmitted++;
      else if (st === "verified") hwVerified++;
      else if (st === "redo") hwRedo++;
      else if (st === "late") hwLate++;
      else hwPending++;
    }
    const hwTotal = homeworks.length;
    const hwCompletionRate = hwTotal > 0 ? Math.round(((hwSubmitted + hwVerified) / hwTotal) * 100) : 0;

    // Assessments
    const totalResults = results.length;
    const passedCount = results.filter((r) => r.isPassed).length;
    const avgMarks =
      totalResults > 0
        ? Number((results.reduce((acc, r) => acc + (r.marksObtained || 0), 0) / totalResults).toFixed(1))
        : 0;
    const passRate = totalResults > 0 ? Number(((passedCount / totalResults) * 100).toFixed(1)) : 0;
    const assessmentsLast30Days = results.filter((r) => r.createdAt && new Date(r.createdAt) >= thirtyDaysAgo).length;

    const recentScores = results
      .slice(0, 6)
      .reverse()
      .map((r) => {
        const criteria = r.criteriaId as { name?: string; maxMarks?: number } | null;
        const assessment = r.assessmentId as { name?: string } | null;
        const maxMarks = criteria?.maxMarks || 100;
        const marks = r.marksObtained || 0;
        const pct = maxMarks > 0 ? Math.round((marks / maxMarks) * 100) : 0;
        return {
          title: assessment?.name || criteria?.name || "Exam",
          marksObtained: marks,
          maxMarks,
          percentage: pct,
          isPassed: Boolean(r.isPassed),
        };
      });

    // Financials
    let completedCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;
    let refundedCount = 0;
    let totalAmount = 0;
    let paidAmount = 0;
    let pendingAmount = 0;

    for (const f of fees) {
      const amt = f.amount || 0;
      totalAmount += amt;
      const isRefunded = f.status === "refunded" || f.refundStatus === "approved";
      const isOverdue = f.status === "pending" && f.dueDate && new Date(f.dueDate) < now;
      if (isRefunded) {
        refundedCount++;
      } else if (f.status === "completed") {
        completedCount++;
        paidAmount += amt;
      } else if (isOverdue || f.status === "overdue") {
        overdueCount++;
        pendingAmount += amt;
      } else {
        pendingCount++;
        pendingAmount += amt;
      }
    }
    const collectibleTotal = paidAmount + pendingAmount;
    const paymentRate = collectibleTotal > 0 ? Number(((paidAmount / collectibleTotal) * 100).toFixed(1)) : 100;

    return {
      profile: {
        name: `${student.firstName || ""} ${student.lastName || ""}`.trim(),
        admissionNumber: student.admissionNumber,
        admissionDate: student.admissionDate ? new Date(student.admissionDate).toISOString() : "",
        photo: student.photo || "",
        isActive: Boolean(student.isActive),
        batchName: populatedBatch?.name || "Unassigned",
      },
      attendance: {
        currentMonthDays,
        presentDays,
        partialDays,
        absentDays,
        percentage: attendancePct,
        recentLeaves: leaves.filter((l) => l.appliedAt && new Date(l.appliedAt) >= thirtyDaysAgo).length,
        pendingLeaves: leaves.filter((l) => l.status === "pending").length,
        monthlyTrend: monthBuckets.map((b) => ({
          month: b.month,
          present: b.present,
          total: b.total,
          percentage: b.total > 0 ? Math.round(((b.present + b.partial * 0.5) / b.total) * 100) : 0,
        })),
      },
      homework: {
        total: hwTotal,
        pending: hwPending,
        submitted: hwSubmitted,
        verified: hwVerified,
        redo: hwRedo,
        late: hwLate,
        completionRate: hwCompletionRate,
        statusBreakdown: [
          { status: "Pending", count: hwPending },
          { status: "Submitted", count: hwSubmitted },
          { status: "Verified", count: hwVerified },
          { status: "Redo", count: hwRedo },
          { status: "Late", count: hwLate },
        ].filter((item) => item.count > 0),
      },
      assessments: {
        totalResults,
        averageMarks: avgMarks,
        passRate,
        passedCount,
        upcomingCount,
        recentScores,
      },
      financial: {
        totalFees: fees.length,
        completedCount,
        pendingCount,
        overdueCount,
        refundedCount,
        totalAmount,
        paidAmount,
        pendingAmount,
        paymentRate,
      },
      recentActivity: {
        homeworkLast30Days: hwLast30,
        attendanceLast30Days,
        assessmentsLast30Days,
      },
    };
  }
}

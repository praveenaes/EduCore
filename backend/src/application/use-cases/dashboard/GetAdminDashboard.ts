import { injectable } from "inversify";
import { IGetAdminDashboardUseCase } from "@/application/ports/use-cases/dashboard/IGetAdminDashboardUseCase";
import { AdminDashboardStatisticsDTO } from "@/application/dto/dashboard/dashboardDtos";
import { StudentModel } from "@/infra/db/models/StudentModel";
import { TeacherModel } from "@/infra/db/models/TeacherModel";
import { BatchModel } from "@/infra/db/models/BatchModel";
import { CenterModel } from "@/infra/db/models/CenterModel";
import { CourseModel } from "@/infra/db/models/CourseModel";
import { ProgramModel } from "@/infra/db/models/ProgramModel";
import { FeeAssignmentModel } from "@/infra/db/models/FeeAssignmentModel";
import { FeePaymentModel } from "@/infra/db/models/FeePaymentModel";
import { AssessmentScheduleModel } from "@/infra/db/models/AssessmentScheduleModel";
import { LeaveRequestModel } from "@/infra/db/models/LeaveRequestModel";

@injectable()
export class GetAdminDashboard implements IGetAdminDashboardUseCase {
  async execute(): Promise<AdminDashboardStatisticsDTO> {
    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sixMonthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalStudents,
      activeStudents,
      newAdmissionsLast30Days,
      totalTeachers,
      activeTeachers,
      newTeachersLast30Days,
      totalBatches,
      activeBatches,
      totalCenters,
      totalCourses,
      totalPrograms,
      pendingLeavesCount,
      feeAssignments,
      feePayments,
      recentAdmissionsSeries,
      centers,
      batches,
      recentStudents,
      upcomingSchedules,
    ] = await Promise.all([
      StudentModel.countDocuments({ isDeleted: false }),
      StudentModel.countDocuments({ isDeleted: false, isActive: true }),
      StudentModel.countDocuments({ isDeleted: false, createdAt: { $gte: thirtyDaysAgo } }),
      TeacherModel.countDocuments({ isDeleted: false }),
      TeacherModel.countDocuments({ isDeleted: false, isActive: true }),
      TeacherModel.countDocuments({ isDeleted: false, createdAt: { $gte: thirtyDaysAgo } }),
      BatchModel.countDocuments({ isDeleted: false }),
      BatchModel.countDocuments({ isDeleted: false, isActive: true }),
      CenterModel.countDocuments({ isDeleted: false }),
      CourseModel.countDocuments({ isDeleted: false }),
      ProgramModel.countDocuments({ isDeleted: false }),
      LeaveRequestModel.countDocuments({ isDeleted: false, status: "pending" }),
      FeeAssignmentModel.find({ isDeleted: false }).select("amount status dueDate refundStatus"),
      FeePaymentModel.find({ isDeleted: false, status: "completed" }).select("amount paymentDate createdAt"),
      StudentModel.find({ isDeleted: false, createdAt: { $gte: sixMonthsStart } }).select("createdAt"),
      CenterModel.find({ isDeleted: false }).select("name _id"),
      BatchModel.find({ isDeleted: false }).select("name centerId _id"),
      StudentModel.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("batchId", "name")
        .select("firstName lastName admissionNumber photo createdAt batchId"),
      AssessmentScheduleModel.find({
        isDeleted: false,
        examDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      })
        .sort({ examDate: 1 })
        .limit(5)
        .populate("assessmentId", "name")
        .populate("courseId", "name")
        .populate("batchId", "name")
        .select("assessmentId courseId batchId examDate startTime endTime"),
    ]);

    // Financial calculations
    let completedCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;
    let refundedCount = 0;
    let pendingRefundRequests = 0;
    let totalRefunded = 0;

    const statusMap = new Map<string, { count: number; amount: number }>([
      ["completed", { count: 0, amount: 0 }],
      ["pending", { count: 0, amount: 0 }],
      ["overdue", { count: 0, amount: 0 }],
      ["refunded", { count: 0, amount: 0 }],
    ]);

    for (const f of feeAssignments) {
      const amt = f.amount || 0;
      if (f.refundStatus === "requested") pendingRefundRequests++;

      const effectiveStatus =
        f.status === "refunded" || f.refundStatus === "approved"
          ? "refunded"
          : f.status === "pending" && f.dueDate && new Date(f.dueDate) < now
          ? "overdue"
          : f.status;

      if (effectiveStatus === "completed") completedCount++;
      else if (effectiveStatus === "overdue") overdueCount++;
      else if (effectiveStatus === "refunded") {
        refundedCount++;
        totalRefunded += amt;
      } else {
        pendingCount++;
      }

      const bucketKey = statusMap.has(effectiveStatus) ? effectiveStatus : "pending";
      const bucket = statusMap.get(bucketKey)!;
      bucket.count += 1;
      bucket.amount += amt;
    }

    const totalAssigned = feeAssignments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const totalCollected = feePayments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const totalPending = Math.max(0, totalAssigned - totalCollected - totalRefunded);
    const collectionRate = totalAssigned > 0 ? Number(((totalCollected / totalAssigned) * 100).toFixed(1)) : 0;

    // 6-month trend buckets
    const monthBuckets: Array<{ key: string; month: string; revenue: number; admissions: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      monthBuckets.push({ key, month: label, revenue: 0, admissions: 0 });
    }
    const bucketByKey = new Map(monthBuckets.map((b) => [b.key, b]));

    for (const p of feePayments) {
      const dt = p.paymentDate || p.createdAt;
      if (!dt) continue;
      const d = new Date(dt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const b = bucketByKey.get(key);
      if (b) b.revenue += p.amount || 0;
    }

    for (const s of recentAdmissionsSeries) {
      if (!s.createdAt) continue;
      const d = new Date(s.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const b = bucketByKey.get(key);
      if (b) b.admissions += 1;
    }

    // Center distribution
    const batchMap = new Map<string, { centerId: string; count: number }>();
    batches.forEach((b) => {
      batchMap.set(b._id.toString(), { centerId: b.centerId?.toString() || "", count: 0 });
    });

    const studentBatchCounts = await StudentModel.aggregate([
      { $match: { isDeleted: false, batchId: { $ne: null } } },
      { $group: { _id: "$batchId", count: { $sum: 1 } } },
    ]);

    const centerStudentMap = new Map<string, number>();
    const centerBatchMap = new Map<string, number>();

    batches.forEach((b) => {
      const cId = b.centerId?.toString();
      if (cId) {
        centerBatchMap.set(cId, (centerBatchMap.get(cId) || 0) + 1);
      }
    });

    studentBatchCounts.forEach((sb) => {
      const bInfo = batchMap.get(sb._id.toString());
      if (bInfo && bInfo.centerId) {
        centerStudentMap.set(
          bInfo.centerId,
          (centerStudentMap.get(bInfo.centerId) || 0) + sb.count
        );
      }
    });

    const centerDistribution = centers.map((c) => {
      const cId = c._id.toString();
      const sCount = centerStudentMap.get(cId) || 0;
      const bCount = centerBatchMap.get(cId) || 0;
      const percentage = totalStudents > 0 ? Number(((sCount / totalStudents) * 100).toFixed(1)) : 0;
      return {
        centerId: cId,
        centerName: c.name,
        studentCount: sCount,
        batchCount: bCount,
        percentage,
      };
    });

    // Recent admissions formatting
    const recentAdmissions = recentStudents.map((s) => ({
      id: s._id.toString(),
      name: `${s.firstName || ""} ${s.lastName || ""}`.trim(),
      admissionNumber: s.admissionNumber || "N/A",
      batchName: (s.batchId as { name?: string } | null)?.name || "Unassigned",
      createdAt: s.createdAt ? s.createdAt.toISOString() : new Date().toISOString(),
      photo: s.photo,
    }));

    // Upcoming assessments formatting
    const upcomingAssessments = upcomingSchedules.map((sc) => ({
      id: sc._id.toString(),
      title: (sc.assessmentId as { name?: string } | null)?.name || "Assessment",
      courseName: (sc.courseId as { name?: string } | null)?.name || "Course",
      batchName: (sc.batchId as { name?: string } | null)?.name || "Batch",
      examDate: sc.examDate ? sc.examDate.toISOString() : "",
      startTime: sc.startTime || "",
      endTime: sc.endTime || "",
    }));

    return {
      overview: {
        totalStudents,
        activeStudents,
        totalTeachers,
        activeTeachers,
        totalBatches,
        activeBatches,
        totalCenters,
        totalCourses,
        totalPrograms,
      },
      financial: {
        totalAssigned,
        totalCollected,
        totalPending,
        totalRefunded,
        completedCount,
        pendingCount,
        overdueCount,
        refundedCount,
        pendingRefundRequests,
        collectionRate,
        statusBreakdown: Array.from(statusMap.entries()).map(([status, v]) => ({
          status,
          count: v.count,
          amount: v.amount,
        })),
      },
      monthlyTrends: monthBuckets.map(({ month, revenue, admissions }) => ({
        month,
        revenue,
        admissions,
      })),
      centerDistribution,
      recentAdmissions,
      upcomingAssessments,
      growth: {
        newAdmissionsLast30Days,
        newTeachersLast30Days,
        pendingLeavesCount,
      },
    };
  }
}

import { injectable } from "inversify";
import { IGetTeacherDashboardUseCase } from "@/application/ports/use-cases/dashboard/IGetTeacherDashboardUseCase";
import { TeacherDashboardStatisticsDTO } from "@/application/dto/dashboard/dashboardDtos";
import { TeacherModel } from "@/infra/db/models/TeacherModel";
import { BatchModel } from "@/infra/db/models/BatchModel";
import { SubjectAssignmentModel } from "@/infra/db/models/SubjectAssignmentModel";
import { StudentModel } from "@/infra/db/models/StudentModel";
import { AttendanceModel } from "@/infra/db/models/AttendanceModel";
import { HomeworkModel } from "@/infra/db/models/HomeworkModel";
import { LeaveRequestModel } from "@/infra/db/models/LeaveRequestModel";
import { AssessmentScheduleModel } from "@/infra/db/models/AssessmentScheduleModel";
import { NotFoundError } from "@/shared/errors/AppError";

@injectable()
export class GetTeacherDashboard implements IGetTeacherDashboardUseCase {
  async execute(userId: string): Promise<TeacherDashboardStatisticsDTO> {
    const teacher = await TeacherModel.findOne({ userId, isDeleted: false }).lean();
    if (!teacher) {
      throw new NotFoundError("Teacher profile not found.");
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));

    const [inChargeBatches, subjectAssignments, homeworks] = await Promise.all([
      BatchModel.find({ teacherId: teacher._id, isDeleted: false, isActive: true })
        .select("_id name courseId")
        .lean(),
      SubjectAssignmentModel.find({ teacherId: teacher._id, isDeleted: false })
        .select("courseId subjectId")
        .lean(),
      HomeworkModel.find({ assignedBy: teacher._id, isDeleted: false, isActive: true })
        .select("submissions createdAt")
        .lean(),
    ]);

    const batchIds = inChargeBatches.map((b) => b._id);
    const courseIdSet = new Set<string>();
    inChargeBatches.forEach((b) => courseIdSet.add(b.courseId.toString()));
    subjectAssignments.forEach((s) => courseIdSet.add(s.courseId.toString()));

    const [
      totalStudents,
      newStudentsLast30Days,
      pendingLeaveRequests,
      upcomingAssessments,
      assessmentsLast30Days,
      batchStudentCounts,
      batchAttendanceDocs,
    ] = await Promise.all([
      batchIds.length > 0
        ? StudentModel.countDocuments({ batchId: { $in: batchIds }, isDeleted: false, isActive: true })
        : 0,
      batchIds.length > 0
        ? StudentModel.countDocuments({ batchId: { $in: batchIds }, isDeleted: false, createdAt: { $gte: thirtyDaysAgo } })
        : 0,
      batchIds.length > 0
        ? LeaveRequestModel.countDocuments({ batchId: { $in: batchIds }, isDeleted: false, status: "pending" })
        : 0,
      batchIds.length > 0
        ? AssessmentScheduleModel.countDocuments({ batchId: { $in: batchIds }, isDeleted: false, examDate: { $gte: todayStart } })
        : 0,
      batchIds.length > 0
        ? AssessmentScheduleModel.countDocuments({ batchId: { $in: batchIds }, isDeleted: false, createdAt: { $gte: thirtyDaysAgo } })
        : 0,
      batchIds.length > 0
        ? StudentModel.aggregate([
            { $match: { batchId: { $in: batchIds }, isDeleted: false, isActive: true } },
            { $group: { _id: "$batchId", count: { $sum: 1 } } },
          ])
        : [],
      batchIds.length > 0
        ? AttendanceModel.find({ batchId: { $in: batchIds }, isDeleted: false, date: { $gte: thirtyDaysAgo } })
            .select("batchId firstHalf secondHalf")
            .lean()
        : [],
    ]);

    const studentCountMap = new Map<string, number>();
    batchStudentCounts.forEach((row: { _id: { toString(): string }; count: number }) => {
      studentCountMap.set(row._id.toString(), row.count);
    });

    const batchAttendance = inChargeBatches.map((batch) => {
      const bId = batch._id.toString();
      const recs = batchAttendanceDocs.filter((a) => a.batchId.toString() === bId);
      let score = 0;
      for (const r of recs) {
        if (r.firstHalf === "present" && r.secondHalf === "present") score += 1;
        else if (r.firstHalf !== "absent" || r.secondHalf !== "absent") score += 0.5;
      }
      const attendanceRate = recs.length > 0 ? Math.round((score / recs.length) * 100) : 0;
      return {
        batchId: bId,
        batchName: batch.name,
        studentCount: studentCountMap.get(bId) || 0,
        attendanceRate,
      };
    });

    // Homework submissions aggregation
    let pending = 0;
    let submitted = 0;
    let verified = 0;
    let redo = 0;
    let late = 0;
    let pendingExtensions = 0;
    let hwLast30 = 0;

    for (const hw of homeworks) {
      if (hw.createdAt && new Date(hw.createdAt) >= thirtyDaysAgo) hwLast30++;
      for (const sub of hw.submissions || []) {
        if (sub.extensionRequest?.status === "pending") pendingExtensions++;
        if (sub.status === "submitted") submitted++;
        else if (sub.status === "verified") verified++;
        else if (sub.status === "redo") redo++;
        else if (sub.status === "late") late++;
        else pending++;
      }
    }
    const totalSubmissions = pending + submitted + verified + redo + late;
    const completionRate = totalSubmissions > 0 ? Math.round(((submitted + verified) / totalSubmissions) * 100) : 0;

    return {
      profile: {
        name: `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim(),
        employeeId: teacher.employeeId,
        experience: teacher.experience || 0,
        specializations: teacher.specializations || "",
        qualifications: teacher.qualifications || "",
        isActive: Boolean(teacher.isActive),
      },
      overview: {
        totalStudents,
        inChargeBatchesCount: inChargeBatches.length,
        assignedSubjectsCount: subjectAssignments.length,
        totalCourses: courseIdSet.size,
      },
      homeworkManagement: {
        totalAssigned: homeworks.length,
        pendingReviews: submitted,
        pendingExtensions,
        completionRate,
        statusBreakdown: [
          { status: "Pending", count: pending },
          { status: "Submitted", count: submitted },
          { status: "Verified", count: verified },
          { status: "Redo", count: redo },
          { status: "Late", count: late },
        ].filter((item) => item.count > 0),
      },
      batchAttendance,
      pendingActions: {
        pendingLeaveRequests,
        pendingHomeworkReviews: submitted,
        pendingExtensions,
        upcomingAssessments,
      },
      recentActivity: {
        newStudentsLast30Days,
        homeworkAssignedLast30Days: hwLast30,
        assessmentsLast30Days,
      },
    };
  }
}

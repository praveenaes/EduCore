import { inject, injectable } from "inversify";
import { TYPES } from "@/config/di/types";
import { IOrganizationRepository } from "@/domain/repositories/IOrganizationRepository";
import { IGetPublicLandingDataUseCase } from "@/application/ports/use-cases/settings/IGetPublicLandingDataUseCase";
import { PublicLandingDataDTO } from "@/application/dto/settings/publicLandingDtos";
import { StudentModel } from "@/infra/db/models/StudentModel";
import { TeacherModel } from "@/infra/db/models/TeacherModel";
import { BatchModel } from "@/infra/db/models/BatchModel";
import { CenterModel } from "@/infra/db/models/CenterModel";
import { ProgramModel } from "@/infra/db/models/ProgramModel";
import { CourseModel } from "@/infra/db/models/CourseModel";
import { AttendanceModel } from "@/infra/db/models/AttendanceModel";
import { AssessmentScheduleModel } from "@/infra/db/models/AssessmentScheduleModel";
import { HomeworkModel } from "@/infra/db/models/HomeworkModel";

@injectable()
export class GetPublicLandingData implements IGetPublicLandingDataUseCase {
  constructor(
    @inject(TYPES.OrganizationRepository)
    private _orgRepo: IOrganizationRepository
  ) {}

  async execute(): Promise<PublicLandingDataDTO> {
    const now = new Date();
    const sixMonthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      org,
      activeStudents,
      activeTeachers,
      activeBatches,
      activeCentersCount,
      totalProgramsCount,
      totalCoursesCount,
      totalAttendanceRecords,
      assessmentsConducted,
      homeworkAssigned,
      programs,
      courses,
      centers,
      recentAttendanceDocs,
    ] = await Promise.all([
      this._orgRepo.get(),
      StudentModel.countDocuments({ isDeleted: false, isActive: true }),
      TeacherModel.countDocuments({ isDeleted: false, isActive: true }),
      BatchModel.countDocuments({ isDeleted: false, isActive: true }),
      CenterModel.countDocuments({ isDeleted: false, status: "active" }),
      ProgramModel.countDocuments({ isDeleted: false }),
      CourseModel.countDocuments({ isDeleted: false }),
      AttendanceModel.countDocuments({ isDeleted: false }),
      AssessmentScheduleModel.countDocuments({ isDeleted: false }),
      HomeworkModel.countDocuments({ isDeleted: false, isActive: true }),
      ProgramModel.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(6)
        .select("name code description")
        .lean(),
      CourseModel.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(6)
        .populate("programId", "name")
        .select("name code description durationMonths levelName levelCount programId")
        .lean(),
      CenterModel.find({ isDeleted: false, status: "active" })
        .sort({ createdAt: 1 })
        .limit(6)
        .select("name code address phone email")
        .lean(),
      AttendanceModel.find({ isDeleted: false, date: { $gte: sixMonthsStart } })
        .select("date firstHalf secondHalf")
        .lean(),
    ]);

    const monthBuckets: Array<{ key: string; month: string; score: number; total: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthBuckets.push({
        key,
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        score: 0,
        total: 0,
      });
    }
    const bucketMap = new Map(monthBuckets.map((b) => [b.key, b]));

    let overallScore = 0;
    for (const rec of recentAttendanceDocs) {
      const pts =
        rec.firstHalf === "present" && rec.secondHalf === "present"
          ? 1
          : rec.firstHalf !== "absent" || rec.secondHalf !== "absent"
          ? 0.5
          : 0;
      overallScore += pts;

      const d = new Date(rec.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const b = bucketMap.get(key);
      if (b) {
        b.score += pts;
        b.total += 1;
      }
    }

    const attendanceRate =
      recentAttendanceDocs.length > 0
        ? Number(((overallScore / recentAttendanceDocs.length) * 100).toFixed(1))
        : 0;

    return {
      organization: {
        name: org?.name || "EduCore",
        logoPath: org?.logoPath || "",
      },
      stats: {
        activeStudents,
        activeTeachers,
        activeBatches,
        activeCenters: activeCentersCount,
        totalPrograms: totalProgramsCount,
        totalCourses: totalCoursesCount,
        totalAttendanceRecords,
        attendanceRate,
        assessmentsConducted,
        homeworkAssigned,
      },
      monthlyAttendanceTrend: monthBuckets.map((b) => ({
        month: b.month,
        rate: b.total > 0 ? Math.round((b.score / b.total) * 100) : 0,
      })),
      programs: programs.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        code: p.code,
        description: p.description,
      })),
      courses: courses.map((c) => ({
        id: c._id.toString(),
        name: c.name,
        code: c.code,
        description: c.description || "",
        durationMonths: c.durationMonths || 0,
        levelName: c.levelName,
        levelCount: c.levelCount,
        programName: (c.programId as { name?: string } | null)?.name || "",
      })),
      centers: centers.map((ct) => ({
        id: ct._id.toString(),
        name: ct.name,
        code: ct.code,
        city: ct.address?.city || "",
        state: ct.address?.state || "",
        phone: ct.phone,
        email: ct.email,
      })),
    };
  }
}

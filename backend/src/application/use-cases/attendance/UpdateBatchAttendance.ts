import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { ITeacherRepository } from '@/domain/repositories/ITeacherRepository';
import { IBatchRepository } from '@/domain/repositories/IBatchRepository';
import { IAttendanceRepository } from '@/domain/repositories/IAttendanceRepository';
import { Attendance } from '@/domain/entities/Attendance';
import { IUpdateBatchAttendanceUseCase } from '../../ports/use-cases/attendance/IUpdateBatchAttendanceUseCase';
import {
  UpdateBatchAttendanceDTO,
  BatchAttendanceResponseDTO,
} from '../../dto/attendance/attendanceDtos';
import { NotFoundError, ForbiddenError, BadRequestError } from '@/shared/errors/AppError';

function getCurrentIstYearAndMonth(): { year: number; month: number; todayString: string } {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const todayString = formatter.format(now); // "YYYY-MM-DD"
  const [year, month] = todayString.split('-').map((v) => parseInt(v, 10));
  return { year, month, todayString };
}

@injectable()
export class UpdateBatchAttendance implements IUpdateBatchAttendanceUseCase {
  constructor(
    @inject(TYPES.TeacherRepository) private _teacherRepo: ITeacherRepository,
    @inject(TYPES.BatchRepository) private _batchRepo: IBatchRepository,
    @inject(TYPES.AttendanceRepository) private _attendanceRepo: IAttendanceRepository
  ) {}

  async execute(dto: UpdateBatchAttendanceDTO): Promise<BatchAttendanceResponseDTO> {
    const teacher = await this._teacherRepo.findByUserId(dto.userId);
    if (!teacher) {
      throw new NotFoundError('Teacher profile not found.');
    }

    const batch = await this._batchRepo.findById(dto.batchId);
    if (!batch || batch.isDeleted) {
      throw new NotFoundError('Batch not found.');
    }

    if (batch.teacherId && batch.teacherId !== teacher.id) {
      throw new ForbiddenError('You are not authorized to update attendance for this batch.');
    }

    const attendanceDate = new Date(dto.date);
    if (isNaN(attendanceDate.getTime())) {
      throw new BadRequestError('Invalid date format.');
    }

    // Current Month & Future Date Validation
    const { year: currentYear, month: currentMonth, todayString } = getCurrentIstYearAndMonth();
    const [targetYear, targetMonth] = dto.date.split('-').map((v) => parseInt(v, 10));

    if (targetYear !== currentYear || targetMonth !== currentMonth) {
      throw new BadRequestError('Attendance can only be marked or updated for dates within the current month.');
    }

    if (dto.date > todayString) {
      throw new BadRequestError('Cannot mark or update attendance for future dates.');
    }

    const existingRecords = await this._attendanceRepo.findByBatchAndDate(
      dto.batchId,
      attendanceDate
    );
  
    // Map existing attendance records by studentId
    const existingMap = new Map<string, Attendance>();
    for (const record of existingRecords) {
      existingMap.set(record.studentId, record);
    }

    const attendanceEntities: Attendance[] = dto.attendances.map((item) => {
      const existing = existingMap.get(item.studentId);

      // Update existing record
      if (existing) {
        existing.updateStatus(
          item.firstHalf,
          item.secondHalf,
          item.remarks,
          dto.userId
        );
        return existing;
      }

      // Create new record for students who don't have attendance yet
      return Attendance.createNew({
        studentId: item.studentId,
        batchId: dto.batchId,
        date: attendanceDate,
        firstHalf: item.firstHalf,
        secondHalf: item.secondHalf,
        remarks: item.remarks,
        markedBy: dto.userId,
      });
    });

    const savedRecords = await this._attendanceRepo.upsertMany(attendanceEntities);

    return {
      batchId: batch.id!,
      batchName: batch.name,
      date: dto.date,
      records: savedRecords.map((r) => ({
        id: r.id,
        studentId: r.studentId,
        admissionNumber: r.admissionNumber ?? '',
        studentName: r.studentName ?? '',
        firstHalf: r.firstHalf,
        secondHalf: r.secondHalf,
        remarks: r.remarks ?? '',
      })),
    };
  }
}

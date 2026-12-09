import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { IStudentRepository } from '@/domain/repositories/IStudentRepository';
import { ILeaveRequestRepository } from '@/domain/repositories/ILeaveRequestRepository';
import { IBatchRepository } from '@/domain/repositories/IBatchRepository';
import { ITeacherRepository } from '@/domain/repositories/ITeacherRepository';
import { LeaveRequest } from '@/domain/entities/LeaveRequest';
import { IApplyLeaveUseCase } from '../../ports/use-cases/leave/IApplyLeaveUseCase';
import { ICreateNotificationUseCase } from '@/application/ports/use-cases/notifications/ICreateNotificationUseCase';
import { ApplyLeaveDTO, LeaveRequestDTO } from '../../dto/leave/leaveDtos';
import { NotFoundError, BadRequestError } from '@/shared/errors/AppError';
import { getHolidayOverlap } from '@/shared/constants/holidays';
import { findLeaveOverlapConflict } from '@/shared/utils/leaveOverlap';
import { meetsCasualLeaveAdvanceNotice } from '@/shared/utils/leaveDateRules';
import { formatLeaveDateRange, notifyBatchTeacherForLeave } from './leaveNotificationHelper';

@injectable()
export class ApplyLeave implements IApplyLeaveUseCase {
  constructor(
    @inject(TYPES.StudentRepository) private _studentRepo: IStudentRepository,
    @inject(TYPES.LeaveRequestRepository) private _leaveRepo: ILeaveRequestRepository,
    @inject(TYPES.BatchRepository) private _batchRepo: IBatchRepository,
    @inject(TYPES.TeacherRepository) private _teacherRepo: ITeacherRepository,
    @inject(TYPES.CreateNotificationUseCase)
    private _createNotificationUseCase: ICreateNotificationUseCase
  ) {}

  async execute(dto: ApplyLeaveDTO): Promise<LeaveRequestDTO> {
    if (!dto.userId) throw new BadRequestError('User ID is required.');

    if (!meetsCasualLeaveAdvanceNotice(dto.type, dto.startDate)) {
      throw new BadRequestError('Casual leave must be applied at least 2 days in advance.');
    }

    const holiday = getHolidayOverlap(dto.startDate, dto.endDate);
    if (holiday) {
      throw new BadRequestError(
        `Cannot request leave: ${holiday.date} is an official school holiday (${holiday.name}).`
      );
    }

    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);

    const student = await this._studentRepo.findByUserId(dto.userId);
    if (!student) {
      throw new NotFoundError('Student profile not found.');
    }
    if (!student.batchId) {
      throw new BadRequestError('Student is not assigned to any batch.');
    }

    const existingLeaves = await this._leaveRepo.findByStudentId(student.id!);
    const overlapError = findLeaveOverlapConflict(
      {
        startDate: dto.startDate,
        endDate: dto.endDate,
        isHalfDay: dto.isHalfDay,
        halfDaySession: dto.halfDaySession,
      },
      existingLeaves,
    );
    if (overlapError) {
      throw new BadRequestError(overlapError);
    }

    const entity = LeaveRequest.createNew({
      studentId: student.id!,
      batchId: student.batchId,
      startDate: start,
      endDate: end,
      type: dto.type,
      reason: dto.reason,
      isHalfDay: dto.isHalfDay ?? false,
      halfDaySession: dto.isHalfDay ? dto.halfDaySession : undefined,
    });

    const saved = await this._leaveRepo.create(entity);
    const studentName = `${student.firstName} ${student.lastName}`.trim() || 'A student';
    const dateRange = formatLeaveDateRange(saved.startDate, saved.endDate);

    await notifyBatchTeacherForLeave({
      batchRepo: this._batchRepo,
      teacherRepo: this._teacherRepo,
      createNotificationUseCase: this._createNotificationUseCase,
      batchId: saved.batchId,
      studentUserId: dto.userId,
      leaveId: saved.id,
      title: 'Leave Application Submitted',
      buildMessage: (batchLabel) =>
        `${studentName}${batchLabel} applied for ${saved.type} leave (${dateRange}).`,
    });

    return {
      id: saved.id!,
      studentId: saved.studentId,
      studentName,
      admissionNumber: student.admissionNumber,
      batchId: saved.batchId,
      startDate: saved.startDate.toISOString().slice(0, 10),
      endDate: saved.endDate.toISOString().slice(0, 10),
      type: saved.type,
      reason: saved.reason,
      status: saved.status,
      appliedAt: saved.appliedAt.toISOString(),
      isHalfDay: saved.isHalfDay,
      halfDaySession: saved.halfDaySession,
      remarks: saved.remarks,
    };
  }
}

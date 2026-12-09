import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { IHomeworkRepository } from '@/domain/repositories/IHomeworkRepository';
import { ITeacherRepository } from '@/domain/repositories/ITeacherRepository';
import { IStudentRepository } from '@/domain/repositories/IStudentRepository';
import { IReviewHomeworkSubmissionUseCase } from '@/application/ports/use-cases/homework/IReviewHomeworkSubmissionUseCase';
import { ICreateNotificationUseCase } from '@/application/ports/use-cases/notifications/ICreateNotificationUseCase';
import { ReviewSubmissionDTO } from '@/application/dto/homework/homeworkDtos';
import { DeliveryChannel, NotificationTargetType } from '@/domain/enums/NotificationEnums';
import { NotFoundError, ForbiddenError, BadRequestError } from '@/shared/errors/AppError';
import { logger } from '@/infra/logger/logger';

@injectable()
export class ReviewHomeworkSubmission implements IReviewHomeworkSubmissionUseCase {
  constructor(
    @inject(TYPES.HomeworkRepository) private _homeworkRepo: IHomeworkRepository,
    @inject(TYPES.TeacherRepository) private _teacherRepo: ITeacherRepository,
    @inject(TYPES.StudentRepository) private _studentRepo: IStudentRepository,
    @inject(TYPES.CreateNotificationUseCase)
    private _createNotificationUseCase: ICreateNotificationUseCase
  ) {}

  async execute(dto: ReviewSubmissionDTO): Promise<void> {
    const teacher = await this._teacherRepo.findByUserId(dto.userId);
    if (!teacher) {
      throw new NotFoundError('Teacher profile not found.');
    }

    const homework = await this._homeworkRepo.findById(dto.homeworkId);
    if (!homework || homework.isDeleted) {
      throw new NotFoundError('Homework assignment not found.');
    }

    if (homework.assignedBy !== teacher.id) {
      throw new ForbiddenError('You are not authorized to review submissions for this homework.');
    }

    // participantId can be either the studentId or sub._id
    const targetSubmission = homework.submissions.find(
      (s) => s.id === dto.participantId || s.studentId === dto.participantId
    );

    if (!targetSubmission) {
      throw new NotFoundError('Student submission record not found.');
    }

    if (targetSubmission.status === 'pending') {
      throw new BadRequestError('Cannot review a pending submission that has not been submitted yet.');
    }

    await this._homeworkRepo.updateSubmission(homework.id!, targetSubmission.studentId, {
      status: dto.status,
      remarks: dto.remarks?.trim() || '',
      verifiedAt: new Date(),
    });

    const student = await this._studentRepo.findById(targetSubmission.studentId);
    const trimmedRemarks = dto.remarks?.trim();

    if (student?.userId) {
      const isApproved = dto.status === 'verified';
      const title = isApproved ? 'Homework Approved' : 'Homework Redo Requested';
      const baseMessage = isApproved
        ? `Your submission for "${homework.title}" has been verified and approved.`
        : `Your teacher requested a redo for "${homework.title}".`;
      const message = trimmedRemarks ? `${baseMessage} Remarks: ${trimmedRemarks}` : baseMessage;

      try {
        await this._createNotificationUseCase.execute({
          title,
          message,
          deliveryChannel: DeliveryChannel.IN_APP,
          targetType: NotificationTargetType.USER,
          targetIds: [student.userId],
          createdBy: dto.userId,
          metadata: {
            entityType: 'homework',
            entityId: homework.id,
            linkUrl: '/student/homework',
          },
        });
      } catch (err) {
        logger.error('Failed to send homework review notification:', err);
      }
    }
  }
}

import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { IHomeworkRepository } from '@/domain/repositories/IHomeworkRepository';
import { ITeacherRepository } from '@/domain/repositories/ITeacherRepository';
import { IStudentRepository } from '@/domain/repositories/IStudentRepository';
import { IReviewHomeworkExtensionUseCase } from '@/application/ports/use-cases/homework/IReviewHomeworkExtensionUseCase';
import { ICreateNotificationUseCase } from '@/application/ports/use-cases/notifications/ICreateNotificationUseCase';
import { ReviewHomeworkExtensionDTO } from '@/application/dto/homework/homeworkDtos';
import { DeliveryChannel, NotificationTargetType } from '@/domain/enums/NotificationEnums';
import { NotFoundError, ForbiddenError, BadRequestError } from '@/shared/errors/AppError';
import { logger } from '@/infra/logger/logger';

@injectable()
export class ReviewHomeworkExtension implements IReviewHomeworkExtensionUseCase {
  constructor(
    @inject(TYPES.HomeworkRepository) private _homeworkRepo: IHomeworkRepository,
    @inject(TYPES.TeacherRepository) private _teacherRepo: ITeacherRepository,
    @inject(TYPES.StudentRepository) private _studentRepo: IStudentRepository,
    @inject(TYPES.CreateNotificationUseCase)
    private _createNotificationUseCase: ICreateNotificationUseCase
  ) {}

  async execute(dto: ReviewHomeworkExtensionDTO): Promise<void> {
    const teacher = await this._teacherRepo.findByUserId(dto.userId);
    if (!teacher) {
      throw new NotFoundError('Teacher profile not found.');
    }

    const homework = await this._homeworkRepo.findById(dto.homeworkId);
    if (!homework || homework.isDeleted) {
      throw new NotFoundError('Homework assignment not found.');
    }

    if (homework.assignedBy !== teacher.id) {
      throw new ForbiddenError('You are not authorized to review requests for this homework.');
    }

    const submission = homework.submissions.find((s) => s.studentId === dto.studentId);
    if (!submission || !submission.extensionRequest) {
      throw new NotFoundError('No extension request found for this student.');
    }

    let parsedExtendedDueDate: Date | null = null;
    if (dto.status === 'approved') {
      if (dto.extendedDueDate) {
        parsedExtendedDueDate = new Date(dto.extendedDueDate);
        if (isNaN(parsedExtendedDueDate.getTime())) {
          throw new BadRequestError('Invalid extended due date format.');
        }
        if (parsedExtendedDueDate <= new Date()) {
          throw new BadRequestError('Extended due date must be in the future.');
        }
      } else {
        // Default to 24 hours from now if teacher didn't select a custom date
        const defaultDue = new Date();
        defaultDue.setHours(defaultDue.getHours() + 24);
        parsedExtendedDueDate = defaultDue;
      }
    }

    homework.reviewExtension(
      dto.studentId,
      dto.status,
      parsedExtendedDueDate,
      dto.teacherRemarks,
      teacher.id
    );

    await this._homeworkRepo.update(homework.id!, homework);

    const student = await this._studentRepo.findById(dto.studentId);
    const trimmedRemarks = dto.teacherRemarks?.trim();

    if (student?.userId) {
      const isApproved = dto.status === 'approved';
      const title = isApproved ? 'Homework Extension Approved' : 'Homework Extension Rejected';
      const baseMessage = isApproved && parsedExtendedDueDate
        ? `Your postponement request for "${homework.title}" was approved. New due date: ${parsedExtendedDueDate.toLocaleDateString('en-IN')}.`
        : isApproved
          ? `Your postponement request for "${homework.title}" was approved.`
          : `Your postponement request for "${homework.title}" was rejected.`;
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
        logger.error('Failed to send homework extension review notification:', err);
      }
    }
  }
}

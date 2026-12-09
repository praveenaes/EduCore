import { IBatchRepository } from '@/domain/repositories/IBatchRepository';
import { ITeacherRepository } from '@/domain/repositories/ITeacherRepository';
import { ICreateNotificationUseCase } from '@/application/ports/use-cases/notifications/ICreateNotificationUseCase';
import { DeliveryChannel, NotificationTargetType } from '@/domain/enums/NotificationEnums';
import { logger } from '@/infra/logger/logger';

/**
 * Formats a leave date or date range into a compact YYYY-MM-DD display string.
 */
export function formatLeaveDateRange(startDate: Date | string, endDate: Date | string): string {
  const startStr =
    startDate instanceof Date ? startDate.toISOString().slice(0, 10) : String(startDate).slice(0, 10);
  const endStr =
    endDate instanceof Date ? endDate.toISOString().slice(0, 10) : String(endDate).slice(0, 10);
  return startStr === endStr ? startStr : `${startStr} to ${endStr}`;
}

/**
 * Resolves the batch in-charge teacher's user account and sends a non-blocking leave notification.
 */
export async function notifyBatchTeacherForLeave(params: {
  batchRepo: IBatchRepository;
  teacherRepo: ITeacherRepository;
  createNotificationUseCase: ICreateNotificationUseCase;
  batchId: string;
  studentUserId: string;
  leaveId?: string;
  title: string;
  buildMessage: (batchLabel: string) => string;
}): Promise<void> {
  try {
    const batch = await params.batchRepo.findById(params.batchId);
    if (!batch?.teacherId) return;

    const teacher = await params.teacherRepo.findById(batch.teacherId);
    if (!teacher?.userId) return;

    const batchLabel = batch.name ? ` (${batch.name})` : '';
    await params.createNotificationUseCase.execute({
      title: params.title,
      message: params.buildMessage(batchLabel),
      deliveryChannel: DeliveryChannel.IN_APP,
      targetType: NotificationTargetType.USER,
      targetIds: [teacher.userId],
      createdBy: params.studentUserId,
      metadata: {
        entityType: 'attendance',
        entityId: params.leaveId,
        linkUrl: '/teacher/batches',
      },
    });
  } catch (err) {
    logger.error(`Failed to send leave notification (${params.title}):`, err);
  }
}

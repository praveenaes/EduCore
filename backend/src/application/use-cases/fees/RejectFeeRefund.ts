import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { IFeeAssignmentRepository } from '@/domain/repositories/IFeeAssignmentRepository';
import { IFeePaymentRepository } from '@/domain/repositories/IFeePaymentRepository';
import { IStudentRepository } from '@/domain/repositories/IStudentRepository';
import { IRejectFeeRefundUseCase } from '@/application/ports/use-cases/fees/IRejectFeeRefundUseCase';
import { ICreateNotificationUseCase } from '@/application/ports/use-cases/notifications/ICreateNotificationUseCase';
import {
  RejectFeeRefundDTO,
  RejectFeeRefundResponseDTO,
} from '@/application/dto/fees/feeDtos';
import { DeliveryChannel, NotificationTargetType } from '@/domain/enums/NotificationEnums';
import { BadRequestError, NotFoundError } from '@/shared/errors/AppError';
import { logger } from '@/infra/logger/logger';

@injectable()
export class RejectFeeRefund implements IRejectFeeRefundUseCase {
  constructor(
    @inject(TYPES.FeePaymentRepository)
    private _paymentRepo: IFeePaymentRepository,
    @inject(TYPES.FeeAssignmentRepository)
    private _feeRepo: IFeeAssignmentRepository,
    @inject(TYPES.StudentRepository)
    private _studentRepo: IStudentRepository,
    @inject(TYPES.CreateNotificationUseCase)
    private _createNotificationUseCase: ICreateNotificationUseCase
  ) {}

  async execute(dto: RejectFeeRefundDTO): Promise<RejectFeeRefundResponseDTO> {
    if (!dto.paymentId) {
      throw new BadRequestError('Payment ID is required.');
    }

    const payment = await this._paymentRepo.findById(dto.paymentId);
    if (!payment || payment.isDeleted) {
      throw new NotFoundError('Payment record not found.');
    }

    if (payment.refundStatus !== 'requested') {
      throw new BadRequestError('No active refund request found for this payment.');
    }

    payment.rejectRefund(dto.remarks);
    if (payment.id) {
      await this._paymentRepo.update(payment.id, {
        refundStatus: 'rejected',
        remarks: dto.remarks ? `Refund rejected: ${dto.remarks}` : payment.remarks,
      });
    }

    const assignment = await this._feeRepo.findById(payment.feeAssignmentId);
    if (assignment && assignment.id) {
      assignment.rejectRefund(dto.remarks);
      await this._feeRepo.update(assignment.id, {
        refundStatus: 'rejected',
        remarks: dto.remarks ? `Refund rejected: ${dto.remarks}` : assignment.remarks,
      });
    }

    const student = await this._studentRepo.findById(payment.studentId);
    const studentUserId = assignment?.userId || student?.userId;

    if (studentUserId && dto.adminUserId) {
      try {
        await this._createNotificationUseCase.execute({
          title: 'Fee Refund Rejected',
          message: dto.remarks
            ? `Your refund request of ₹${Number(payment.amount).toLocaleString('en-IN')} for ${assignment?.title || 'Fee Payment'} was declined: ${dto.remarks}`
            : `Your refund request of ₹${Number(payment.amount).toLocaleString('en-IN')} for ${assignment?.title || 'Fee Payment'} was declined.`,
          deliveryChannel: DeliveryChannel.IN_APP,
          targetType: NotificationTargetType.USER,
          targetIds: [studentUserId],
          createdBy: dto.adminUserId,
          metadata: {
            entityType: 'fee',
            entityId: payment.feeAssignmentId,
            linkUrl: '/student/fees',
          },
        });
      } catch (err) {
        logger.error('Failed to send refund rejection notification to student:', err);
      }
    }

    return {
      success: true,
      message: 'Refund request rejected successfully.',
    };
  }
}

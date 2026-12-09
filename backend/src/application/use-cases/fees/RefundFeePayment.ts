import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { IFeeAssignmentRepository } from '@/domain/repositories/IFeeAssignmentRepository';
import { IFeePaymentRepository } from '@/domain/repositories/IFeePaymentRepository';
import { IStudentRepository } from '@/domain/repositories/IStudentRepository';
import { IPaymentService } from '@/application/ports/services/IPaymentService';
import { IRefundFeePaymentUseCase } from '@/application/ports/use-cases/fees/IRefundFeePaymentUseCase';
import { ICreateNotificationUseCase } from '@/application/ports/use-cases/notifications/ICreateNotificationUseCase';
import {
  RefundFeePaymentDTO,
  RefundFeePaymentResponseDTO,
} from '@/application/dto/fees/feeDtos';
import { DeliveryChannel, NotificationTargetType } from '@/domain/enums/NotificationEnums';
import { BadRequestError, NotFoundError } from '@/shared/errors/AppError';
import { logger } from '@/infra/logger/logger';

@injectable()
export class RefundFeePayment implements IRefundFeePaymentUseCase {
  constructor(
    @inject(TYPES.FeePaymentRepository)
    private _paymentRepo: IFeePaymentRepository,
    @inject(TYPES.FeeAssignmentRepository)
    private _feeRepo: IFeeAssignmentRepository,
    @inject(TYPES.PaymentService)
    private _paymentService: IPaymentService,
    @inject(TYPES.StudentRepository)
    private _studentRepo: IStudentRepository,
    @inject(TYPES.CreateNotificationUseCase)
    private _createNotificationUseCase: ICreateNotificationUseCase
  ) {}

  async execute(dto: RefundFeePaymentDTO): Promise<RefundFeePaymentResponseDTO> {
    if (!dto.paymentId) {
      throw new BadRequestError('Payment ID is required for refund.');
    }

    const payment = await this._paymentRepo.findById(dto.paymentId);
    if (!payment || payment.isDeleted) {
      throw new NotFoundError('Payment record not found.');
    }

    if (payment.status !== 'completed') {
      throw new BadRequestError(
        `Cannot refund a payment with status "${payment.status}". Only completed payments can be refunded.`
      );
    }

    if (!payment.gatewayTransactionId) {
      throw new BadRequestError('Missing gateway transaction ID for refund processing.');
    }

    // Call Razorpay refund API
    const refundResult = await this._paymentService.createRefund({
      paymentId: payment.gatewayTransactionId,
      amount: dto.amount,
      notes: {
        reason: dto.reason || 'Admin initiated refund',
        feeAssignmentId: payment.feeAssignmentId,
      },
    });

    payment.markRefunded({ remarks: dto.reason || 'Refunded by administrator' });
    if (payment.id) {
      await this._paymentRepo.update(payment.id, {
        status: 'refunded',
        refundStatus: 'approved',
        remarks: dto.reason || 'Refunded by administrator',
      });
    }

    await this._feeRepo.update(payment.feeAssignmentId, {
      status: 'refunded',
      refundStatus: 'approved',
      remarks: dto.reason ? `Refunded: ${dto.reason}` : 'Fee payment refunded',
    });

    const [assignment, student] = await Promise.all([
      this._feeRepo.findById(payment.feeAssignmentId),
      this._studentRepo.findById(payment.studentId),
    ]);
    const studentUserId = assignment?.userId || student?.userId;

    if (studentUserId && dto.adminUserId) {
      try {
        await this._createNotificationUseCase.execute({
          title: 'Fee Refund Approved',
          message: `Your refund of ₹${Number(payment.amount).toLocaleString('en-IN')} for ${assignment?.title || 'Fee Payment'} has been approved and processed.`,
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
        logger.error('Failed to send refund approval notification to student:', err);
      }
    }

    return {
      success: true,
      message: 'Fee payment refunded successfully.',
      refundId: refundResult.refundId,
      amount: refundResult.amount,
      status: refundResult.status,
    };
  }
}

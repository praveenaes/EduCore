import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { IFeeAssignmentRepository } from '@/domain/repositories/IFeeAssignmentRepository';
import { IFeePaymentRepository } from '@/domain/repositories/IFeePaymentRepository';
import { IStudentRepository } from '@/domain/repositories/IStudentRepository';
import { IPaymentService } from '@/application/ports/services/IPaymentService';
import {
  IProcessFeeWebhookUseCase,
  ProcessFeeWebhookDTO,
  ProcessFeeWebhookResponseDTO,
} from '@/application/ports/use-cases/fees/IProcessFeeWebhookUseCase';
import { ICreateNotificationUseCase } from '@/application/ports/use-cases/notifications/ICreateNotificationUseCase';
import { DeliveryChannel, NotificationTargetType } from '@/domain/enums/NotificationEnums';
import { logger } from '@/infra/logger/logger';

@injectable()
export class ProcessFeeWebhook implements IProcessFeeWebhookUseCase {
  constructor(
    @inject(TYPES.FeeAssignmentRepository)
    private _feeRepo: IFeeAssignmentRepository,
    @inject(TYPES.FeePaymentRepository)
    private _paymentRepo: IFeePaymentRepository,
    @inject(TYPES.PaymentService)
    private _paymentService: IPaymentService,
    @inject(TYPES.StudentRepository)
    private _studentRepo: IStudentRepository,
    @inject(TYPES.CreateNotificationUseCase)
    private _createNotificationUseCase: ICreateNotificationUseCase
  ) {}

  async execute(dto: ProcessFeeWebhookDTO): Promise<ProcessFeeWebhookResponseDTO> {
    const isValid = this._paymentService.verifyWebhookSignature(dto.rawBody, dto.signature);
    if (!isValid) {
      logger.warn('[Webhook] Invalid Razorpay webhook signature');
      return { success: false, message: 'Invalid webhook signature.' };
    }

    const event = dto.payload?.event;
    const paymentEntity = dto.payload?.payload?.payment?.entity;
    const orderEntity = dto.payload?.payload?.order?.entity;

    const gatewayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const transactionId =
      paymentEntity?.notes?.transactionId || orderEntity?.notes?.transactionId;

    let payment = gatewayOrderId
      ? await this._paymentRepo.findByGatewayOrderId(gatewayOrderId)
      : null;

    if (!payment && transactionId) {
      payment = await this._paymentRepo.findByTransactionId(transactionId);
    }

    if (!payment) {
      logger.info(`[Webhook] No matching payment record found for order ${gatewayOrderId}`);
      return { success: true, message: 'No matching payment record.' };
    }

    if (event === 'payment.captured' || event === 'order.paid') {
      if (payment.status === 'completed') {
        return { success: true, message: 'Payment already completed.' };
      }

      const bank = paymentEntity?.bank;
      const vpa = paymentEntity?.vpa;
      const gatewayRrn =
        paymentEntity?.acquirer_data?.rrn || paymentEntity?.acquirer_data?.bank_transaction_id;
      const paymentMethod = paymentEntity?.method || 'online';
      const gatewayTransactionId = paymentEntity?.id;

      if (payment.id) {
        await this._paymentRepo.update(payment.id, {
          status: 'completed',
          gatewayTransactionId,
          bank,
          vpa,
          gatewayRrn,
          paymentMethod,
          paymentDate: new Date(),
        });
      }

      await this._feeRepo.update(payment.feeAssignmentId, {
        status: 'completed',
      });

      const [assignment, student] = await Promise.all([
        this._feeRepo.findById(payment.feeAssignmentId),
        this._studentRepo.findById(payment.studentId),
      ]);
      const createdBy = student?.userId || assignment?.userId;
      const studentName = student
        ? `${student.firstName} ${student.lastName}`.trim()
        : 'A student';

      if (createdBy) {
        try {
          await this._createNotificationUseCase.execute({
            title: 'Fee Payment Received',
            message: `${studentName} paid ₹${Number(payment.amount).toLocaleString('en-IN')} for ${assignment?.title || 'Fee Payment'}.`,
            deliveryChannel: DeliveryChannel.IN_APP,
            targetType: NotificationTargetType.ADMIN,
            targetIds: [],
            createdBy,
            metadata: {
              entityType: 'fee',
              entityId: payment.feeAssignmentId,
              linkUrl: '/admin/fees',
            },
          });
        } catch (err) {
          logger.error('[Webhook] Failed to send fee payment notification to admins:', err);
        }
      }

      logger.info(`[Webhook] Fee payment completed successfully for assignment ${payment.feeAssignmentId}`);
      return { success: true, message: 'Payment captured and fee completed.' };
    }

    if (event === 'payment.failed') {
      if (payment.status !== 'completed' && payment.id) {
        await this._paymentRepo.update(payment.id, {
          status: 'failed',
          remarks: paymentEntity?.error_description || 'Payment failed at gateway.',
        });
      }
      return { success: true, message: 'Payment failure recorded.' };
    }

    return { success: true, message: `Event ${event} acknowledged.` };
  }
}

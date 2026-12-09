import React from 'react';
import { Modal } from '../../../components/Modal';
import { Button } from '../../../components/Button';
import { Receipt, Printer, CheckCircle2, Building2, RotateCcw } from 'lucide-react';
import type { FeeAssignment } from '../../../types/fee';

export interface FeeReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  fee: FeeAssignment | null;
}

export const FeeReceiptModal: React.FC<FeeReceiptModalProps> = ({
  isOpen,
  onClose,
  fee,
}) => {
  if (!fee) return null;

  const handlePrint = () => {
    window.print();
  };

  const receiptNumber = `REC-${(fee.id || 'FE000000').slice(-8).toUpperCase()}`;
  const isRefunded = fee.status === 'refunded' || fee.refundStatus === 'approved';
  const formattedDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(fee.amount);

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-fee-receipt, #printable-fee-receipt * {
            visibility: visible;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #printable-fee-receipt {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            border: 1px solid #e0e3ea;
            box-shadow: none;
            border-radius: 0;
          }
        }
      `}</style>

      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Fee Payment Receipt"
        size="lg"
        icon={<Receipt className="h-5 w-5 text-brand-600" />}
        footer={
          <div className="flex items-center justify-between w-full">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={handlePrint}
              leftIcon={<Printer className="h-4 w-4 mr-1.5" />}
            >
              Print / Save as PDF
            </Button>
          </div>
        }
      >
        <div
          id="printable-fee-receipt"
          className="bg-white rounded-xl border border-neutral-200 shadow-xs overflow-hidden text-neutral-800"
        >
          {/* Top Brand Accent Bar */}
          <div className="h-1.5 bg-gradient-to-r from-brand-900 via-brand-600 to-brand-500" />

          <div className="p-6 sm:p-7 space-y-6">
            {/* Standardized Letterhead & Receipt Metadata */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-neutral-200">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 border border-brand-200/80 text-brand-700">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-lg font-extrabold tracking-tight text-neutral-900 uppercase leading-tight">
                    EduCore Academy
                  </h1>
                  <p className="text-xs text-neutral-500 font-medium mt-0.5">
                    Official Student Fee Payment Receipt
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    accounts@educore.com
                  </p>
                </div>
              </div>

              <div className="sm:text-right bg-neutral-50 sm:bg-transparent p-3 sm:p-0 rounded-lg border sm:border-none border-neutral-200/70">
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-brand-700 bg-brand-50 border border-brand-200/80 px-2.5 py-0.5 rounded-md mb-2">
                  Payment Receipt
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex sm:justify-end gap-2">
                    <span className="text-neutral-400">Receipt No:</span>
                    <span className="font-mono font-bold text-neutral-900">{receiptNumber}</span>
                  </div>
                  <div className="flex sm:justify-end gap-2">
                    <span className="text-neutral-400">Issue Date:</span>
                    <span className="font-semibold text-neutral-700">{formattedDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Highlighted Amount & Status Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-neutral-50/90 border border-neutral-200/80 px-5 py-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
                  {isRefunded ? 'Refunded Amount' : 'Total Amount Paid'}
                </span>
                <span className="text-2xl font-extrabold tracking-tight text-neutral-900 tabular-nums mt-0.5 block">
                  {formattedAmount}
                </span>
              </div>
              <div className="sm:text-right">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block mb-1">
                  Status
                </span>
                {isRefunded ? (
                  <span className="inline-flex items-center gap-1.5 font-bold text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1 rounded-full text-xs">
                    <RotateCcw className="w-3.5 h-3.5 text-purple-600" />
                    REFUNDED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    PAID
                  </span>
                )}
              </div>
            </div>

            {/* Student / Billed-To Details */}
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">
                Student Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-neutral-200/90 p-4 text-xs">
                <div>
                  <span className="text-neutral-400 block mb-0.5">Student Name</span>
                  <span className="font-bold text-neutral-900 text-sm">
                    {fee.studentName || 'Student'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block mb-0.5">Admission Number</span>
                  <span className="font-mono font-semibold text-neutral-900 text-sm">
                    {fee.admissionNumber || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-400 block mb-0.5">Batch / Class</span>
                  <span className="font-semibold text-neutral-800 text-sm">
                    {fee.batchName || 'General Batch'}
                  </span>
                </div>
              </div>
            </div>

            {/* Itemized Fee Table */}
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">
                Payment Breakdown
              </h2>
              <div className="border border-neutral-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 text-neutral-500 uppercase text-[11px] tracking-wider font-semibold border-b border-neutral-200">
                    <tr>
                      <th className="py-2.5 px-4 w-10">#</th>
                      <th className="py-2.5 px-4">Description</th>
                      <th className="py-2.5 px-4">Payment Method</th>
                      <th className="py-2.5 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    <tr>
                      <td className="py-3.5 px-4 text-neutral-400 font-mono align-top">01</td>
                      <td className="py-3.5 px-4 align-top">
                        <span className="font-semibold text-neutral-900 block">{fee.title}</span>
                        {fee.remarks && (
                          <span className="text-neutral-500 text-[11px] block mt-0.5">
                            {fee.remarks}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-600 align-top">
                        Online (Razorpay Gateway)
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-neutral-900 tabular-nums align-top">
                        {formattedAmount}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="bg-brand-50/50 border-t-2 border-neutral-200">
                      <td colSpan={3} className="py-3 px-4 text-right font-bold text-neutral-700">
                        {isRefunded ? 'Total Refunded' : 'Total Paid'}
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-sm text-brand-700 tabular-nums">
                        {formattedAmount}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Standardized Footer */}
            <div className="pt-4 border-t border-dashed border-neutral-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[11px] text-neutral-400">
              <div className="space-y-0.5">
                <p className="text-neutral-500 font-medium">
                  Computer-generated receipt, valid without physical signature.
                </p>
                <p>For any billing queries, contact accounts@educore.com</p>
              </div>
              <div className="sm:text-center pt-2 sm:pt-0">
                <div className="w-32 border-b border-neutral-300 pb-1 mb-1" />
                <span className="font-semibold text-neutral-600 block">Authorized Signatory</span>
                <span className="text-[10px] text-neutral-400">EduCore Academy</span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default FeeReceiptModal;

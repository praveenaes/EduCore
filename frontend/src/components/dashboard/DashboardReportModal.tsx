import React from 'react';
import { Printer, FileText, Building2 } from 'lucide-react';
import { Modal } from '../Modal';
import { Button } from '../Button';

export interface ReportMetric {
  label: string;
  value: string | number;
}

export interface ReportSection {
  title: string;
  columns: string[];
  rows: Array<Array<string | number>>;
}

export interface DashboardReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportTitle: string;
  subtitle: string;
  metrics: ReportMetric[];
  sections: ReportSection[];
}

export const DashboardReportModal: React.FC<DashboardReportModalProps> = ({
  isOpen,
  onClose,
  reportTitle,
  subtitle,
  metrics,
  sections,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const generatedAt = new Date().toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-dashboard-report, #printable-dashboard-report * {
            visibility: visible;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #printable-dashboard-report {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 16px;
            border: none;
            box-shadow: none;
          }
        }
      `}</style>

      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={reportTitle}
        size="xl"
        icon={<FileText className="h-5 w-5 text-brand-600" />}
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
          id="printable-dashboard-report"
          className="bg-white rounded-xl border border-neutral-200 overflow-hidden text-neutral-800"
        >
          <div className="h-1.5 bg-gradient-to-r from-brand-900 via-brand-600 to-brand-500" />
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-neutral-200">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 border border-brand-200 text-brand-700">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-lg font-extrabold uppercase tracking-tight text-neutral-900">
                    EduCore Academy
                  </h1>
                  <p className="text-xs font-semibold text-neutral-700">{reportTitle}</p>
                  <p className="text-[11px] text-neutral-500">{subtitle}</p>
                </div>
              </div>
              <div className="text-xs sm:text-right">
                <span className="text-neutral-400 block">Generated On</span>
                <span className="font-semibold text-neutral-800">{generatedAt}</span>
              </div>
            </div>

            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">
                Summary Metrics
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {metrics.map((m, idx) => (
                  <div key={idx} className="rounded-lg border border-neutral-200 bg-neutral-50/80 p-3">
                    <span className="text-[11px] text-neutral-500 block">{m.label}</span>
                    <span className="text-sm font-bold text-neutral-900 tabular-nums mt-0.5 block">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {sections.map((section, idx) => (
              <div key={idx}>
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  {section.title}
                </h2>
                <div className="border border-neutral-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-neutral-50 text-neutral-600 uppercase text-[10px] font-bold border-b border-neutral-200">
                      <tr>
                        {section.columns.map((col, cIdx) => (
                          <th key={cIdx} className="py-2 px-3">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {section.rows.length === 0 ? (
                        <tr>
                          <td colSpan={section.columns.length} className="py-4 text-center text-neutral-400">
                            No records available
                          </td>
                        </tr>
                      ) : (
                        section.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} className="py-2 px-3 text-neutral-800">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-dashed border-neutral-200 flex justify-between text-[11px] text-neutral-400">
              <span>Computer-generated report — EduCore Academy</span>
              <span>accounts@educore.com</span>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default DashboardReportModal;

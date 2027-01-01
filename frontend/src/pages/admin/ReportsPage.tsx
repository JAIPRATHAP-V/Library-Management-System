import React, { useState } from 'react';
import { reportApi } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import {
  FileSpreadsheet,
  Download,
  Boxes,
  Repeat,
  AlertTriangle,
  DollarSign,
  FileCheck,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

interface ReportCardProps {
  title: string;
  description: string;
  icon: any;
  iconBg: string;
  iconColor: string;
  columns: string[];
  onDownload: () => Promise<void>;
  isLoading: boolean;
}

const ReportCard: React.FC<ReportCardProps> = ({
  title,
  description,
  icon: Icon,
  iconBg,
  iconColor,
  columns,
  onDownload,
  isLoading,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-12 h-12 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">{title}</h3>
            <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3 h-3" /> Live CSV Export
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-4 leading-relaxed">{description}</p>

        <div className="bg-slate-50 rounded-xl p-3 mb-5 border border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Included Fields
          </span>
          <div className="flex flex-wrap gap-1.5">
            {columns.map((col, idx) => (
              <span
                key={idx}
                className="text-[11px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-mono"
              >
                {col}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={onDownload}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-sm shadow-md shadow-teal-600/20 active:scale-95 transition-all disabled:opacity-50"
      >
        <Download className="w-4 h-4" />
        {isLoading ? 'Generating CSV...' : 'Download CSV Report'}
      </button>
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const { showSuccess, showError } = useToast();
  const [downloadingReport, setDownloadingReport] = useState<string | null>(null);

  const downloadFile = (blobData: any, filename: string) => {
    const url = window.URL.createObjectURL(new Blob([blobData]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleExport = async (type: string, filename: string, fetcher: () => Promise<any>) => {
    setDownloadingReport(type);
    try {
      const response = await fetcher();
      downloadFile(response.data, filename);
      showSuccess(`${filename} downloaded successfully!`);
    } catch (e: any) {
      showError('Failed to generate report export');
    } finally {
      setDownloadingReport(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Library Audit & Reports</h1>
            <span className="px-2 py-0.5 bg-teal-50 border border-teal-200 text-teal-700 text-[11px] font-bold rounded-full">
              Production Export
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Export comprehensive institutional records for NAAC, NBA, NIRF, and administrative audits
          </p>
        </div>
      </div>

      {/* Grid of Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Inventory Report */}
        <ReportCard
          title="Master Inventory & Accession Ledger"
          description="Complete physical inventory register with individual barcode accessions, shelf locations, purchase dates, condition degradation, and circulation statuses."
          icon={Boxes}
          iconBg="bg-teal-50"
          iconColor="text-teal-600"
          columns={[
            'Accession No',
            'ISBN',
            'Book Title',
            'Shelf Location',
            'Condition',
            'Status',
            'Purchase Date',
          ]}
          isLoading={downloadingReport === 'inventory'}
          onDownload={() =>
            handleExport(
              'inventory',
              `library-inventory-${new Date().toISOString().split('T')[0]}.csv`,
              reportApi.exportInventoryCsv
            )
          }
        />

        {/* Circulation Report */}
        <ReportCard
          title="Circulation Transactions Register"
          description="Historical record of all issued and returned literature, borrowing members, timestamps, desk attendants, due dates, and return condition assessments."
          icon={Repeat}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          columns={[
            'Issue Number',
            'Book Title',
            'Accession No',
            'Member ID',
            'Member Name',
            'Issue Date',
            'Due Date',
            'Status',
          ]}
          isLoading={downloadingReport === 'circulation'}
          onDownload={() =>
            handleExport(
              'circulation',
              `circulation-register-${new Date().toISOString().split('T')[0]}.csv`,
              reportApi.exportCirculationCsv
            )
          }
        />

        {/* Overdue Items Report */}
        <ReportCard
          title="Delinquent & Overdue Books"
          description="Actionable intelligence detailing books held past their scheduled due dates, delinquent borrower contacts, days overdue, and automatically accrued penalties."
          icon={AlertTriangle}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          columns={[
            'Issue Number',
            'Book Title',
            'Accession No',
            'Member Name',
            'Member Email',
            'Due Date',
            'Days Overdue',
            'Accrued Fine',
          ]}
          isLoading={downloadingReport === 'overdue'}
          onDownload={() =>
            handleExport(
              'overdue',
              `overdue-report-${new Date().toISOString().split('T')[0]}.csv`,
              reportApi.exportOverdueCsv
            )
          }
        />

        {/* Fine & Fee Collections */}
        <ReportCard
          title="Fine Collections & Dues Audit"
          description="Financial compliance ledger reflecting all accrued overdue charges, damage assessments, settled payment methods (Cash, UPI, Card), and authorized waivers."
          icon={DollarSign}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          columns={[
            'Fine Number',
            'Member ID',
            'Member Name',
            'Type',
            'Total Amount',
            'Paid Amount',
            'Balance Due',
            'Status',
          ]}
          isLoading={downloadingReport === 'fines'}
          onDownload={() =>
            handleExport(
              'fines',
              `fine-collection-audit-${new Date().toISOString().split('T')[0]}.csv`,
              reportApi.exportFinesCsv
            )
          }
        />
      </div>

      {/* Guidelines info */}
      <div className="bg-slate-900 text-slate-300 p-6 rounded-2xl border border-slate-800 flex items-start gap-4">
        <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl mt-0.5">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-white font-bold text-sm">Regulatory Compliance & Automated Backups</h4>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            All generated reports follow standard RFC 4180 CSV specifications and can be opened in
            Microsoft Excel, Google Sheets, or imported directly into university ERP modules. Data is
            queried live against MySQL transactions ensuring zero discrepancy.
          </p>
        </div>
      </div>
    </div>
  );
};

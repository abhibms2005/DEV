import React from 'react';
import { Download, FileSpreadsheet, FileText, Printer, CheckCircle } from 'lucide-react';
import { api } from '../../api/client';

export default function Stage09Export({ session }) {
  if (!session) return null;

  const csvUrl = api.getExportCsvUrl(session.session_id);
  const excelUrl = api.getExportExcelUrl(session.session_id);
  const reportUrl = api.getExportReportUrl(session.session_id);

  const openReport = () => {
    window.open(reportUrl, '_blank');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-4">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Download & Export Reports</h2>
        <p className="text-xs text-slate-500 mt-1">
          Export cleaned datasets and self-contained HTML/PDF analysis reports.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Cleaned CSV */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Cleaned Dataset (.csv)</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Export the current active cleaned dataset with all imputed values, duplicate removals, and type conversions.
            </p>
          </div>

          <a
            href={csvUrl}
            download={`cleaned_${session.filename}.csv`}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV</span>
          </a>
        </div>

        {/* Card 2: Cleaned Excel */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Cleaned Excel (.xlsx)</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Native Microsoft Excel format ready for reporting, pivots, and cross-functional distribution.
            </p>
          </div>

          <a
            href={excelUrl}
            download={`cleaned_${session.filename}.xlsx`}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Excel</span>
          </a>
        </div>

        {/* Card 3: Standalone HTML Analysis Report */}
        <div className="bg-white rounded-2xl border-2 border-brand-200 p-6 shadow-xs flex flex-col justify-between hover:border-brand-300 transition-all bg-gradient-to-b from-brand-50/30 to-white">
          <div>
            <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center mb-4 shadow-md shadow-brand-500/20">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Executive HTML / PDF Report</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Standalone, styled analysis report with executive insights, KPI badges, quality audit, and a 1-click Print/PDF button.
            </p>
          </div>

          <button
            onClick={openReport}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Open & Print Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}

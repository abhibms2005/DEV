import React from 'react';
import { Download, FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { api } from '../../api/client';

export default function ExportSection({ session }) {
  if (!session) return null;

  const csvUrl = api.getExportCsvUrl(session.session_id);
  const excelUrl = api.getExportExcelUrl(session.session_id);
  const reportUrl = api.getExportReportUrl(session.session_id);

  const openReport = () => {
    window.open(reportUrl, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Cleaned CSV (Emerald / Teal) */}
        <div className="rounded-2xl p-6 flex flex-col justify-between border border-emerald-300/80 dark:border-emerald-800/60 bg-gradient-to-br from-emerald-50/70 to-teal-50/30 dark:from-emerald-950/30 dark:to-slate-900/80 shadow-sm hover:-translate-y-1 transition-all">
          <div>
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
              Cleaned Dataset (.csv)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Standard CSV file incorporating all applied missing value imputations, duplicate purges, and schema overrides.
            </p>
          </div>

          <a
            href={csvUrl}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Cleaned CSV</span>
          </a>
        </div>

        {/* Card 2: Cleaned Excel (Indigo / Blue) */}
        <div className="rounded-2xl p-6 flex flex-col justify-between border border-indigo-300/80 dark:border-indigo-800/60 bg-gradient-to-br from-indigo-50/70 to-blue-50/30 dark:from-indigo-950/30 dark:to-slate-900/80 shadow-sm hover:-translate-y-1 transition-all">
          <div>
            <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
              Cleaned Workbook (.xlsx)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Microsoft Excel spreadsheet ready for local pivot analysis, business presentations, and stakeholder review.
            </p>
          </div>

          <a
            href={excelUrl}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Cleaned Excel</span>
          </a>
        </div>

        {/* Card 3: Executive HTML/PDF Report (Violet / Fuchsia) */}
        <div className="rounded-2xl p-6 flex flex-col justify-between border border-violet-300/80 dark:border-violet-800/60 bg-gradient-to-br from-violet-50/70 to-fuchsia-50/30 dark:from-violet-950/30 dark:to-slate-900/80 shadow-sm hover:-translate-y-1 transition-all">
          <div>
            <div className="w-11 h-11 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-4 shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
              Printable HTML / PDF Report
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Self-contained analysis document with dataset KPIs, health audit, and synthesized plain-English takeaways.
            </p>
          </div>

          <button
            onClick={openReport}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 shadow-md shadow-violet-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Open &amp; Print Report</span>
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Printer, RefreshCw, AlertCircle } from 'lucide-react';
import { api } from '../../api/client';

export default function ExportSection({ session }) {
  const [downloading, setDownloading] = useState(null); // 'csv' | 'excel' | 'report' | null
  const [error, setError] = useState(null);

  if (!session) return null;

  const baseName = (session.filename || 'dataset').replace(/\.[^/.]+$/, '');

  const triggerBlobDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadCsv = async () => {
    if (downloading) return;
    setDownloading('csv');
    setError(null);
    try {
      const blob = await api.downloadExportCsv(session.session_id);
      triggerBlobDownload(blob, `cleaned_${baseName}.csv`);
    } catch (err) {
      console.error('CSV export failed', err);
      setError(err.response?.data?.detail || 'Failed to download CSV. If the server restarted, please re-upload your dataset.');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadExcel = async () => {
    if (downloading) return;
    setDownloading('excel');
    setError(null);
    try {
      const blob = await api.downloadExportExcel(session.session_id);
      triggerBlobDownload(blob, `cleaned_${baseName}.xlsx`);
    } catch (err) {
      console.error('Excel export failed', err);
      setError(err.response?.data?.detail || 'Failed to download Excel workbook. If the server restarted, please re-upload your dataset.');
    } finally {
      setDownloading(null);
    }
  };

  const handleOpenReport = async () => {
    if (downloading) return;
    setDownloading('report');
    setError(null);
    // Open window synchronously on click so popup blockers don't block it after await
    const reportWindow = window.open('', '_blank');
    try {
      const html = await api.getExportReportHtml(session.session_id);
      if (reportWindow && !reportWindow.closed) {
        reportWindow.document.open();
        reportWindow.document.write(html);
        reportWindow.document.close();
      } else {
        // Fallback if popup was blocked: download standalone HTML file
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        triggerBlobDownload(blob, `report_${baseName}.html`);
      }
    } catch (err) {
      if (reportWindow && !reportWindow.closed) {
        reportWindow.close();
      }
      console.error('Report export failed', err);
      setError(err.response?.data?.detail || 'Failed to generate report. If the server restarted, please re-upload your dataset.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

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

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={downloading !== null}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 disabled:opacity-60 shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {downloading === 'csv' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{downloading === 'csv' ? 'Downloading...' : 'Download Cleaned CSV'}</span>
          </button>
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

          <button
            type="button"
            onClick={handleDownloadExcel}
            disabled={downloading !== null}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 disabled:opacity-60 shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {downloading === 'excel' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>{downloading === 'excel' ? 'Preparing Excel...' : 'Download Cleaned Excel'}</span>
          </button>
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
            type="button"
            onClick={handleOpenReport}
            disabled={downloading !== null}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 disabled:opacity-60 shadow-md shadow-violet-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {downloading === 'report' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
            <span>{downloading === 'report' ? 'Generating Report...' : 'Open & Print Report'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

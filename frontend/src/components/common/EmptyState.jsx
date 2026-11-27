import React from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle, ArrowRight } from 'lucide-react';

export default function EmptyState({ onUploadClick }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-2xl mx-auto shadow-xs my-8">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 mx-auto flex items-center justify-center shadow-xs mb-6">
        <FileSpreadsheet className="w-8 h-8" />
      </div>

      <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
        No Dataset Active Yet
      </h2>
      <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
        Upload any CSV, Excel (.xlsx, or .xls) file. SmartData will dynamically infer column schemas, compute health metrics, run automated EDA, and generate plain-English takeaways.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-slate-500 font-medium">
        <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
          Zero Hardcoded Schema
        </span>
        <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
          No External AI Keys Needed
        </span>
        <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
          Multi-Sheet Support
        </span>
      </div>

      <div className="mt-8">
        <button
          onClick={onUploadClick}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/20 transition-all cursor-pointer"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Dataset to Begin</span>
          <ArrowRight className="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>
  );
}

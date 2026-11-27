import React from 'react';
import { Database, RotateCcw, UploadCloud, Activity, CheckCircle2 } from 'lucide-react';

export default function Header({ session, onResetToRaw, onUploadNew, isResetting }) {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-slate-900">SmartData</span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-brand-50 text-brand-700 border border-brand-200">
                100% Dynamic Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">Automated Data Exploration & Visualization</p>
          </div>
        </div>

        {/* Session details & Actions */}
        <div className="flex items-center gap-3">
          {session ? (
            <>
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <span className="font-semibold text-slate-700 max-w-[160px] truncate" title={session.filename}>
                  {session.filename}
                </span>
                <span className="text-slate-400">&bull;</span>
                <span className="text-slate-600">{session.total_rows.toLocaleString()} rows &times; {session.total_columns} cols</span>
              </div>

              <button
                onClick={onResetToRaw}
                disabled={isResetting}
                title="Discard all cleaning steps and revert dataset to original uploaded state"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 hover:text-slate-900 transition-colors disabled:opacity-50"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Reset to Raw</span>
              </button>

              <button
                onClick={onUploadNew}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-white bg-brand-600 hover:bg-brand-700 transition-colors shadow-xs"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload New</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span>FastAPI Connected</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wand2, RotateCcw, Sliders, CheckCircle2, 
  Trash2, AlertCircle, Hash, Calendar, 
  AlignLeft, RefreshCw, ChevronDown, ChevronUp, Check,
  Database, ShieldCheck, Zap, Activity
} from 'lucide-react';
import HealthRing from '../common/HealthRing';
import AnimatedCounter from '../common/AnimatedCounter';

export default function CommandHero({
  session,
  qualityData,
  onAutoClean,
  onGranularClean,
  onResetToRaw,
  isCleaning,
  isResetting,
  cleaningDiff,
}) {
  const [showGranular, setShowGranular] = useState(false);
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [stripWhitespace, setStripWhitespace] = useState(true);
  const [globalMissing, setGlobalMissing] = useState('none');
  const [selectedDropCols, setSelectedDropCols] = useState([]);

  const health = qualityData?.health || {};
  const duplicates = qualityData?.duplicates || {};
  const score = health.score ?? 0;
  const rating = health.rating || 'Analyzing';
  const columns = Object.keys(session?.column_types || {});

  const toggleDropCol = (col) => {
    setSelectedDropCols(prev =>
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    );
  };

  const handleApplyGranular = () => {
    onGranularClean({
      remove_duplicates: removeDuplicates,
      strip_whitespace: stripWhitespace,
      drop_columns: selectedDropCols.length > 0 ? selectedDropCols : null,
      global_missing_strategy: globalMissing,
    });
  };

  // Status badge styling for health score
  let statusBadge = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700';
  let healthCardBg = 'bg-gradient-to-br from-emerald-50/80 to-teal-50/40 dark:from-emerald-950/30 dark:to-slate-900/80 border-emerald-200/90 dark:border-emerald-800/80';
  if (score < 50) {
    statusBadge = 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-700';
    healthCardBg = 'bg-gradient-to-br from-rose-50/80 to-amber-50/40 dark:from-rose-950/30 dark:to-slate-900/80 border-rose-200/90 dark:border-rose-800/80';
  } else if (score < 80) {
    statusBadge = 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-700';
    healthCardBg = 'bg-gradient-to-br from-amber-50/80 to-yellow-50/40 dark:from-amber-950/30 dark:to-slate-900/80 border-amber-200/90 dark:border-amber-800/80';
  }

  const dupCount = duplicates.total_duplicates || 0;

  return (
    <div className="space-y-6">
      {/* 1. VIBRANT 5-COLUMN COLOR-CODED KPI BENTO ROW (Uniform Heights) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Metric 1: Health Score */}
        <div className={`rounded-2xl p-4 sm:p-5 flex items-center justify-between border ${healthCardBg} shadow-sm h-full hover:-translate-y-0.5 transition-all`}>
          <div>
            <span className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Health Score
            </span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold border ${statusBadge}`}>
                {rating}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1.5 block">
              {health.missing_penalty > 0 || health.duplicate_penalty > 0
                ? `-${(health.missing_penalty || 0) + (health.duplicate_penalty || 0)} penalty pts`
                : 'Zero structural flaws'}
            </span>
          </div>
          <HealthRing score={score} rating={rating} size={58} strokeWidth={5} />
        </div>

        {/* Metric 2: Total Records (Indigo-to-Blue) */}
        <div className="rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-indigo-200/90 dark:border-indigo-800/80 bg-gradient-to-br from-indigo-50/80 to-blue-50/40 dark:from-indigo-950/40 dark:to-slate-900/80 shadow-sm h-full hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
              Total Records
            </span>
            <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Database className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white my-1">
            <AnimatedCounter value={session?.total_rows || 0} />
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Active dataset rows
          </span>
        </div>

        {/* Metric 3: Total Attributes & Composition (Violet-to-Fuchsia) */}
        <div className="rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-violet-200/90 dark:border-violet-800/80 bg-gradient-to-br from-violet-50/80 to-fuchsia-50/40 dark:from-violet-950/40 dark:to-slate-900/80 shadow-sm h-full hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-violet-700 dark:text-violet-400 uppercase tracking-wider">
              Attributes
            </span>
            <span className="text-xs font-black font-mono px-2 py-0.5 rounded-md bg-violet-100 dark:bg-violet-900/60 text-violet-800 dark:text-violet-200">
              {session?.total_columns || 0} cols
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1 my-1.5">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200">
              <Hash className="w-2.5 h-2.5" /> {session?.numeric_columns || 0}
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-800 dark:text-fuchsia-200">
              <AlignLeft className="w-2.5 h-2.5" /> {session?.categorical_columns || 0}
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200">
              <Calendar className="w-2.5 h-2.5" /> {session?.datetime_columns || 0}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Inferred column schema
          </span>
        </div>

        {/* Metric 4: Missing Cells (Amber-to-Orange) */}
        <div className="rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-amber-200/90 dark:border-amber-800/80 bg-gradient-to-br from-amber-50/80 to-orange-50/40 dark:from-amber-950/40 dark:to-slate-900/80 shadow-sm h-full hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-amber-700 dark:text-amber-400 uppercase tracking-wider">
              Missing Cells
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className={`text-2xl sm:text-3xl font-black my-1 ${health.missing_percentage > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-white'}`}>
            {health.missing_percentage ?? 0}%
          </div>
          <div className="space-y-1">
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-1.5 rounded-full" 
                style={{ width: `${Math.min(100, (health.missing_percentage || 0) * 2)}%` }}
              ></div>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
              Unpopulated cells
            </span>
          </div>
        </div>

        {/* Metric 5: Duplicate Rows (Rose-to-Pink) */}
        <div className="rounded-2xl p-4 sm:p-5 flex flex-col justify-between col-span-2 md:col-span-1 border border-rose-200/90 dark:border-rose-800/80 bg-gradient-to-br from-rose-50/80 to-pink-50/40 dark:from-rose-950/40 dark:to-slate-900/80 shadow-sm h-full hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-rose-700 dark:text-rose-400 uppercase tracking-wider">
              Duplicate Rows
            </span>
            <div className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Trash2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className={`text-2xl sm:text-3xl font-black my-1 ${dupCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
            <AnimatedCounter value={dupCount} />
          </div>
          <div>
            {dupCount === 0 ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <Check className="w-2.5 h-2.5" /> Clean &bull; 0 Duplicates
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                {duplicates.duplicate_percentage || 0}% identical rows
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. SHOWSTOPPER FULL-GRADIENT AUTOMATED CLEANING COMMAND BANNER */}
      <div className="relative rounded-2xl p-5 sm:p-6 overflow-hidden bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-xl shadow-indigo-500/20">
        {/* Subtle Shimmer Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent shimmer-sweep pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-white/20 backdrop-blur-md text-white mb-1">
              <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse"></span>
              <span>Automated Cleansing Engine</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white">
              Instant 1-Click Clean &bull; Deduplication &bull; Missing Imputation
            </h3>
            <p className="text-xs text-white/90 max-w-xl leading-relaxed">
              Purges exact duplicate records, trims text whitespace, drops uninformative columns (&gt;90% null), and resolves missing values deterministically.
            </p>
          </div>

          {/* Action Button Group */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-center md:justify-end shrink-0">
            <button
              onClick={onResetToRaw}
              disabled={isResetting}
              className="px-3.5 py-2.5 text-xs font-bold rounded-xl text-white bg-white/15 hover:bg-white/25 active:bg-white/30 border border-white/25 backdrop-blur-md transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
              title="Revert dataset to raw uploaded state"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
              <span>Reset to Raw</span>
            </button>

            <button
              onClick={() => setShowGranular(!showGranular)}
              className="px-3.5 py-2.5 text-xs font-bold rounded-xl text-white bg-white/15 hover:bg-white/25 active:bg-white/30 border border-white/25 backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-200" />
              <span>Granular Studio</span>
              {showGranular ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={onAutoClean}
              disabled={isCleaning}
              className="px-5 py-2.5 text-xs font-black rounded-xl text-indigo-900 bg-white hover:bg-indigo-50 active:bg-indigo-100 shadow-lg shadow-indigo-950/20 transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              {isCleaning ? (
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
              ) : (
                <Wand2 className="w-4 h-4 text-indigo-600" />
              )}
              <span>Run One-Click Auto-Clean</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. LIVE BEFORE-VS-AFTER CLEANING DIFF BANNER */}
      <AnimatePresence>
        {cleaningDiff && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-4 sm:p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-black text-xs sm:text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Cleansing Transformations Active on Current Session</span>
                </div>
                <button
                  onClick={onResetToRaw}
                  disabled={isResetting}
                  className="text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  Revert to Raw
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-white/90 dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">
                    Rows
                  </span>
                  <span className="font-extrabold font-mono text-slate-900 dark:text-white mt-0.5 block text-sm">
                    {cleaningDiff.rows_before} &rarr; {cleaningDiff.rows_after}
                  </span>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                    {cleaningDiff.rows_removed} removed
                  </span>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">
                    Missing Fixed
                  </span>
                  <span className="font-extrabold font-mono text-slate-900 dark:text-white mt-0.5 block text-sm">
                    {cleaningDiff.missing_before} &rarr; {cleaningDiff.missing_after}
                  </span>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                    {cleaningDiff.missing_fixed} cells resolved
                  </span>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">
                    Duplicates Purged
                  </span>
                  <span className="font-extrabold font-mono text-slate-900 dark:text-white mt-0.5 block text-sm">
                    {cleaningDiff.duplicates_removed}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    identical rows removed
                  </span>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/90 p-3 rounded-xl border border-emerald-200/80 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold block">
                    Columns Kept
                  </span>
                  <span className="font-extrabold font-mono text-slate-900 dark:text-white mt-0.5 block text-sm">
                    {cleaningDiff.cols_after}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    {cleaningDiff.cols_removed > 0 ? `${cleaningDiff.cols_removed} dropped` : 'all columns intact'}
                  </span>
                </div>
              </div>

              {cleaningDiff.actions_taken && cleaningDiff.actions_taken.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-emerald-200/60 dark:border-emerald-800/60 text-[11px] text-emerald-900 dark:text-emerald-300">
                  <span className="font-black mr-1">Applied Actions:</span>
                  <span>{cleaningDiff.actions_taken.join(' • ')}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. COLLAPSIBLE GRANULAR STUDIO DRAWER */}
      <AnimatePresence>
        {showGranular && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white/80 dark:bg-slate-800/75 rounded-2xl p-5 sm:p-6 space-y-4 border border-indigo-200/90 dark:border-indigo-900/80 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-700">
                <span className="font-black text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Granular Cleansing Studio</span>
                </span>
                <button
                  onClick={() => setShowGranular(false)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Rules */}
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-800/70 cursor-pointer hover:border-indigo-300">
                    <input
                      type="checkbox"
                      checked={removeDuplicates}
                      onChange={(e) => setRemoveDuplicates(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        Remove duplicate rows
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">Purges duplicate record instances</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-800/70 cursor-pointer hover:border-indigo-300">
                    <input
                      type="checkbox"
                      checked={stripWhitespace}
                      onChange={(e) => setStripWhitespace(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                    />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        Trim string whitespace
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">Strips leading and trailing blank spaces</span>
                    </div>
                  </label>

                  <div>
                    <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1.5">
                      Global Missing Values Strategy
                    </label>
                    <select
                      value={globalMissing}
                      onChange={(e) => setGlobalMissing(e.target.value)}
                      className="w-full text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 text-slate-800 dark:text-slate-200 shadow-sm focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="none">Do not alter missing values globally</option>
                      <option value="drop_rows">Drop any row containing missing cells</option>
                      <option value="fill_median">Impute numeric missing cells with Median</option>
                      <option value="fill_mean">Impute numeric missing cells with Mean</option>
                      <option value="fill_mode">Impute categorical missing cells with Mode</option>
                    </select>
                  </div>
                </div>

                {/* Drop Columns Multi-Select */}
                <div>
                  <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1.5">
                    Select Columns to Drop ({selectedDropCols.length} selected)
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-2.5 border border-slate-200/80 dark:border-slate-700/80 rounded-xl bg-white/70 dark:bg-slate-800/70">
                    {columns.map((col) => {
                      const isSelected = selectedDropCols.includes(col);
                      return (
                        <button
                          key={col}
                          type="button"
                          onClick={() => toggleDropCol(col)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 line-through'
                              : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:border-indigo-300'
                          }`}
                        >
                          {col}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700 flex justify-end">
                <button
                  onClick={handleApplyGranular}
                  disabled={isCleaning}
                  className="px-5 py-2.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 shadow-md shadow-indigo-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  Apply Custom Cleansing Settings
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

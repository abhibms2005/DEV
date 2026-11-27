import React, { useState } from 'react';
import { 
  Wand2, Trash2, CheckCircle2, RotateCcw, AlertCircle, 
  ArrowRight, Sliders, Scissors, ArrowDownUp, RefreshCw 
} from 'lucide-react';
import { api } from '../../api/client';

export default function Stage04Cleaning({ session, onDatasetUpdated }) {
  const [loading, setLoading] = useState(false);
  const [diff, setDiff] = useState(null);
  const [error, setError] = useState(null);

  // Granular form state
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [stripWhitespace, setStripWhitespace] = useState(true);
  const [globalMissing, setGlobalMissing] = useState('none');
  const [selectedDropCols, setSelectedDropCols] = useState([]);
  const [typeOverrides, setTypeOverrides] = useState({});

  const columns = Object.keys(session?.column_types || {});

  // Handle One-Click Auto-Clean
  const handleAutoClean = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.autoClean(session.session_id);
      setDiff(res.diff);
      onDatasetUpdated(res);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to auto-clean dataset.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Granular Custom Clean
  const handleGranularClean = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        remove_duplicates: removeDuplicates,
        strip_whitespace: stripWhitespace,
        drop_columns: selectedDropCols.length > 0 ? selectedDropCols : null,
        type_overrides: Object.keys(typeOverrides).length > 0 ? typeOverrides : null,
        global_missing_strategy: globalMissing,
      };
      const res = await api.granularClean(session.session_id, payload);
      setDiff(res.diff);
      onDatasetUpdated(res);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to apply custom cleaning operations.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Reset to Raw
  const handleReset = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.resetDataset(session.session_id);
      setDiff(null);
      onDatasetUpdated(res);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to reset dataset.');
    } finally {
      setLoading(false);
    }
  };

  const toggleDropCol = (col) => {
    setSelectedDropCols(prev => 
      prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]
    );
  };

  const setColType = (col, type) => {
    setTypeOverrides(prev => ({
      ...prev,
      [col]: type
    }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Interactive Data Cleaning</h2>
          <p className="text-xs text-slate-500 mt-1">
            Fix missing values, strip trailing spaces, remove duplicate rows, or override column data types.
          </p>
        </div>

        <button
          onClick={handleReset}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-all shadow-2xs self-start md:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
          <span>Reset to Raw Data</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Before vs After Diff Banner */}
      {diff && (
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Cleaning Actions Applied Successfully</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100">
              <span className="text-slate-500 block">Row Count</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                {diff.rows_before} &rarr; {diff.rows_after}
              </span>
              <span className="text-[11px] text-emerald-600 font-medium">
                {diff.rows_removed} removed
              </span>
            </div>

            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100">
              <span className="text-slate-500 block">Missing Cells</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                {diff.missing_before} &rarr; {diff.missing_after}
              </span>
              <span className="text-[11px] text-emerald-600 font-medium">
                {diff.missing_fixed} fixed/imputed
              </span>
            </div>

            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100">
              <span className="text-slate-500 block">Duplicates Dropped</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                {diff.duplicates_removed}
              </span>
              <span className="text-[11px] text-slate-500">Identical rows purged</span>
            </div>

            <div className="bg-white/80 p-3 rounded-xl border border-emerald-100">
              <span className="text-slate-500 block">Columns Dropped</span>
              <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                {diff.cols_removed}
              </span>
              <span className="text-[11px] text-slate-500">{diff.cols_after} active columns</span>
            </div>
          </div>

          {diff.actions_taken && diff.actions_taken.length > 0 && (
            <div className="mt-3 pt-3 border-t border-emerald-200/60">
              <div className="text-[11px] font-semibold text-emerald-900 mb-1">Actions Performed:</div>
              <ul className="list-disc list-inside text-[11px] text-emerald-800 space-y-0.5">
                {diff.actions_taken.map((act, i) => (
                  <li key={i}>{act}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Action Choice: One-Click vs Granular */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Option 1: One-Click Auto-Clean */}
        <div className="bg-gradient-to-b from-brand-50/50 to-white rounded-2xl border-2 border-brand-200 p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-500/20 mb-4">
              <Wand2 className="w-5 h-5" />
            </div>
            <h3 className="font-extrabold text-slate-900 text-lg">One-Click Auto-Clean</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Instantly cleans the dataset with industry best-practices:
            </p>
            <ul className="mt-3 space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                <span>Trim whitespace & string null placeholders</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                <span>Remove exact duplicate records</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                <span>Drop columns with &gt;90% missingness</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                <span>Impute numeric missing cells with median</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                <span>Impute categorical missing cells with mode</span>
              </li>
            </ul>
          </div>

          <button
            onClick={handleAutoClean}
            disabled={loading}
            className="mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            <span>Run One-Click Auto-Clean</span>
          </button>
        </div>

        {/* Option 2: Granular Manual Cleaning Controls */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-slate-700" />
              <h3 className="font-bold text-slate-900 text-base">Granular Cleaning Controls</h3>
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeDuplicates}
                  onChange={(e) => setRemoveDuplicates(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 h-4 w-4"
                />
                <span className="font-medium text-slate-800">Remove duplicate rows</span>
              </label>

              <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stripWhitespace}
                  onChange={(e) => setStripWhitespace(e.target.checked)}
                  className="rounded text-brand-600 focus:ring-brand-500 h-4 w-4"
                />
                <span className="font-medium text-slate-800">Trim leading/trailing spaces</span>
              </label>
            </div>

            {/* Missing Value Handling */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Missing Values Global Strategy
              </label>
              <select
                value={globalMissing}
                onChange={(e) => setGlobalMissing(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 focus:ring-2 focus:ring-brand-500"
              >
                <option value="none">Do not alter missing values globally</option>
                <option value="drop_rows">Drop any row containing missing values</option>
                <option value="fill_median">Fill missing numeric values with Median</option>
                <option value="fill_mean">Fill missing numeric values with Mean</option>
                <option value="fill_mode">Fill missing categorical values with Mode</option>
              </select>
            </div>

            {/* Drop Columns Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Drop Specific Columns ({selectedDropCols.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-xl bg-slate-50/50">
                {columns.map((col) => {
                  const isSelected = selectedDropCols.includes(col);
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => toggleDropCol(col)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-rose-100 text-rose-800 border border-rose-300 line-through'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleGranularClean}
              disabled={loading}
              className="py-2.5 px-6 rounded-xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>Apply Custom Cleaning Rules</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

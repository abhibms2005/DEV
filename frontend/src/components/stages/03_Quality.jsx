import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, AlertTriangle, Copy, TrendingDown, 
  HelpCircle, CheckCircle, Info, Sparkles 
} from 'lucide-react';
import KPICard from '../common/KPICard';
import { api } from '../../api/client';

export default function Stage03Quality({ session }) {
  const [quality, setQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('audit'); // 'audit', 'duplicates', 'outliers'

  useEffect(() => {
    if (!session?.session_id) return;
    const fetchQuality = async () => {
      setLoading(true);
      try {
        const res = await api.getQuality(session.session_id);
        setQuality(res);
      } catch (err) {
        console.error('Failed to load quality audit', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuality();
  }, [session?.session_id]);

  if (loading) {
    return <div className="text-center py-16 text-slate-500">Evaluating dataset quality metrics...</div>;
  }

  if (!quality) {
    return <div className="text-center py-16 text-slate-500">Quality information could not be retrieved.</div>;
  }

  const { health, audit, duplicates, outliers } = quality;
  const score = health?.score || 0;

  // Determine health color badge
  const getScoreTheme = (s) => {
    if (s >= 85) return { color: 'text-emerald-600', bg: 'bg-emerald-500', border: 'border-emerald-200', tag: 'bg-emerald-50 text-emerald-700' };
    if (s >= 70) return { color: 'text-blue-600', bg: 'bg-blue-500', border: 'border-blue-200', tag: 'bg-blue-50 text-blue-700' };
    if (s >= 50) return { color: 'text-amber-600', bg: 'bg-amber-500', border: 'border-amber-200', tag: 'bg-amber-50 text-amber-700' };
    return { color: 'text-rose-600', bg: 'bg-rose-500', border: 'border-rose-200', tag: 'bg-rose-50 text-rose-700' };
  };

  const theme = getScoreTheme(score);

  return (
    <div className="space-y-6">
      {/* Top Health Score Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
            {/* Health Gauge Circle */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={theme.color}
                strokeDasharray={`${score}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-900 leading-none">{score}</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">/ 100</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-900">Overall Data Health</h2>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${theme.tag}`}>
                {health?.rating}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 max-w-xl">{health?.summary}</p>
          </div>
        </div>

        {/* Penalty breakdown chips */}
        <div className="flex flex-wrap md:flex-col gap-2 w-full md:w-auto text-xs shrink-0">
          <div className="flex items-center justify-between gap-4 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Missingness Penalty:</span>
            <span className="font-semibold text-rose-600">-{health?.missing_penalty} pts</span>
          </div>
          <div className="flex items-center justify-between gap-4 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Duplicates Penalty:</span>
            <span className="font-semibold text-rose-600">-{health?.duplicate_penalty} pts</span>
          </div>
          <div className="flex items-center justify-between gap-4 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500">Structural Anomaly Penalty:</span>
            <span className="font-semibold text-rose-600">-{health?.anomaly_penalty} pts</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard
          label="Missing Cells"
          value={`${health?.missing_percentage}%`}
          subtext="Percentage of blank or unpopulated data cells"
          icon={AlertTriangle}
          color={health?.missing_percentage > 15 ? 'rose' : 'emerald'}
        />
        <KPICard
          label="Duplicate Rows"
          value={`${duplicates?.total_duplicates || 0}`}
          badge={`${duplicates?.duplicate_percentage || 0}%`}
          subtext="Exact identical rows identified across the dataset"
          icon={Copy}
          color={duplicates?.total_duplicates > 0 ? 'amber' : 'emerald'}
        />
        <KPICard
          label="Numeric Outliers (IQR)"
          value={`${outliers?.length || 0} Columns`}
          subtext="Attributes containing extreme data points beyond 1.5x IQR"
          icon={TrendingDown}
          color={outliers?.length > 0 ? 'purple' : 'emerald'}
        />
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200 flex gap-6 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 transition-colors ${
            activeTab === 'audit'
              ? 'border-b-2 border-brand-600 text-brand-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Column-Wise Health Audit ({audit?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('duplicates')}
          className={`pb-3 transition-colors flex items-center gap-1.5 ${
            activeTab === 'duplicates'
              ? 'border-b-2 border-brand-600 text-brand-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Duplicate Rows Preview</span>
          {duplicates?.total_duplicates > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
              {duplicates.total_duplicates}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('outliers')}
          className={`pb-3 transition-colors flex items-center gap-1.5 ${
            activeTab === 'outliers'
              ? 'border-b-2 border-brand-600 text-brand-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Outlier Analysis (IQR Method)</span>
          {outliers?.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-100 text-purple-800 font-bold">
              {outliers.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: Column-Wise Health Audit */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3 font-semibold">Column Name</th>
                  <th className="p-3 font-semibold">Type</th>
                  <th className="p-3 font-semibold">Missing Count</th>
                  <th className="p-3 font-semibold">Missing %</th>
                  <th className="p-3 font-semibold">Unique Values</th>
                  <th className="p-3 font-semibold">Quality Flags</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {audit.map((col) => (
                  <tr key={col.name} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3 font-bold text-slate-800">{col.name}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                        {col.detected_type}
                      </span>
                    </td>
                    <td className="p-3 font-mono">{col.missing_count.toLocaleString()}</td>
                    <td className="p-3 font-mono">
                      <span className={col.missing_percentage > 20 ? 'text-rose-600 font-bold' : 'text-slate-700'}>
                        {col.missing_percentage}%
                      </span>
                    </td>
                    <td className="p-3 font-mono">
                      {col.unique_count.toLocaleString()} ({col.unique_percentage}%)
                    </td>
                    <td className="p-3">
                      {col.flags && col.flags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {col.flags.map((flag, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200"
                            >
                              {flag}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-emerald-600 text-xs flex items-center gap-1 font-medium">
                          <CheckCircle className="w-3.5 h-3.5" /> Clean
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Duplicate Rows Preview */}
      {activeTab === 'duplicates' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          {duplicates?.total_duplicates === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="font-bold text-slate-800 text-sm">No duplicate rows found!</p>
              <p className="text-xs text-slate-500 mt-1">Every row in the active dataset is unique.</p>
            </div>
          ) : (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Identified {duplicates.total_duplicates} Duplicate Records
                  </h3>
                  <p className="text-xs text-slate-500">
                    Below is a sample of duplicate rows found. You can remove all duplicate rows in Stage 4 (Data Cleaning).
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <tr>
                      {audit.slice(0, 7).map((col) => (
                        <th key={col.name} className="p-2.5 whitespace-nowrap">{col.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {duplicates.sample_duplicates.map((row, idx) => (
                      <tr key={idx} className="hover:bg-amber-50/50">
                        {audit.slice(0, 7).map((col) => (
                          <td key={col.name} className="p-2.5 max-w-[200px] truncate text-slate-700">
                            {String(row[col.name] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Outlier Detection Summary */}
      {activeTab === 'outliers' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          {outliers?.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="font-bold text-slate-800 text-sm">No extreme outliers detected!</p>
              <p className="text-xs text-slate-500 mt-1">
                All numeric values fall neatly within standard 1.5x interquartile range thresholds.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Info className="w-4 h-4 text-brand-600 shrink-0" />
                <span>
                  The <strong>Interquartile Range (IQR)</strong> rule flags data points below{' '}
                  <code>Q1 - 1.5*IQR</code> or above <code>Q3 + 1.5*IQR</code>.
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <tr>
                      <th className="p-3">Attribute</th>
                      <th className="p-3">Outliers Count</th>
                      <th className="p-3">Share %</th>
                      <th className="p-3">Q1 (25%)</th>
                      <th className="p-3">Q3 (75%)</th>
                      <th className="p-3">Lower Bound</th>
                      <th className="p-3">Upper Bound</th>
                      <th className="p-3">Min Outlier</th>
                      <th className="p-3">Max Outlier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {outliers.map((o) => (
                      <tr key={o.column} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-800 font-sans">{o.column}</td>
                        <td className="p-3 font-bold text-purple-700">{o.count}</td>
                        <td className="p-3">{o.percentage}%</td>
                        <td className="p-3 text-slate-600">{o.q1}</td>
                        <td className="p-3 text-slate-600">{o.q3}</td>
                        <td className="p-3 text-slate-500">{o.lower_bound}</td>
                        <td className="p-3 text-slate-500">{o.upper_bound}</td>
                        <td className="p-3 text-rose-600">{o.min_outlier}</td>
                        <td className="p-3 text-rose-600">{o.max_outlier}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

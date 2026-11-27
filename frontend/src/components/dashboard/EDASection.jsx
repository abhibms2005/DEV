import React from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import PlotlyChart from '../common/PlotlyChart';

export default function EDASection({ edaData, isDark }) {
  const eda = edaData || {};
  const { numeric_summary = [], categorical_summary = [], correlation = {} } = eda;

  // Build heatmap Plotly spec if at least 2 numeric columns exist
  let heatmapData = [];
  let heatmapLayout = {};
  if (correlation?.columns && correlation.columns.length >= 2) {
    heatmapData = [{
      z: correlation.matrix,
      x: correlation.columns,
      y: correlation.columns,
      type: 'heatmap',
      colorscale: isDark ? [
        [0.0, '#06b6d4'],
        [0.5, '#060918'],
        [1.0, '#ec4899']
      ] : [
        [0.0, '#4f46e5'],
        [0.5, '#ffffff'],
        [1.0, '#ec4899']
      ],
      zmin: -1,
      zmax: 1,
      hoverongaps: false
    }];
    heatmapLayout = {
      margin: { l: 80, r: 40, t: 25, b: 80 },
      xaxis: { tickangle: -30 },
      yaxis: { autorange: 'reversed' }
    };
  }

  return (
    <div className="space-y-6">
      {/* 1. Numerical Statistics Table Sub-Card */}
      {numeric_summary.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-800/75 rounded-2xl p-5 sm:p-6 space-y-3.5 border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span>Numerical Distribution Metrics</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
              {numeric_summary.length} Continuous Columns
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200/80 dark:border-slate-700/80 rounded-xl">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-gradient-to-r from-indigo-50 via-violet-50 to-fuchsia-50 dark:from-slate-900 dark:via-indigo-950/60 dark:to-slate-900 border-b border-indigo-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-extrabold">
                <tr>
                  <th className="px-3.5 py-3">Attribute</th>
                  <th className="px-3.5 py-3">Count</th>
                  <th className="px-3.5 py-3">Mean</th>
                  <th className="px-3.5 py-3">Median</th>
                  <th className="px-3.5 py-3">Std Dev</th>
                  <th className="px-3.5 py-3">Min</th>
                  <th className="px-3.5 py-3">25% (Q1)</th>
                  <th className="px-3.5 py-3">75% (Q3)</th>
                  <th className="px-3.5 py-3">Max</th>
                  <th className="px-3.5 py-3">Skewness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                {numeric_summary.map((num) => (
                  <tr key={num.column} className="hover:bg-indigo-50/40 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-3.5 py-3 font-bold text-slate-900 dark:text-slate-100 font-sans">{num.column}</td>
                    <td className="px-3.5 py-3 text-slate-600 dark:text-slate-400">{num.count.toLocaleString()}</td>
                    <td className="px-3.5 py-3 font-extrabold text-slate-900 dark:text-white">{num.mean}</td>
                    <td className="px-3.5 py-3 text-slate-800 dark:text-slate-200">{num.median}</td>
                    <td className="px-3.5 py-3 text-slate-600 dark:text-slate-400">{num.std}</td>
                    <td className="px-3.5 py-3 text-slate-600 dark:text-slate-400">{num.min}</td>
                    <td className="px-3.5 py-3 text-slate-500">{num.q25}</td>
                    <td className="px-3.5 py-3 text-slate-500">{num.q75}</td>
                    <td className="px-3.5 py-3 text-slate-600 dark:text-slate-400">{num.max}</td>
                    <td className="px-3.5 py-3 font-sans">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                        Math.abs(num.skewness) < 0.5 
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                      }`}>
                        {num.skewness} ({num.skew_label.split(' ')[0]})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Categorical Distribution Sub-Card (Padded Cards, Thicker h-2 Bars, Clean Spacing) */}
      {categorical_summary.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-800/75 rounded-2xl p-5 sm:p-6 space-y-4 border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-fuchsia-500"></span>
              <span>Categorical Frequencies &amp; Class Distributions</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black bg-fuchsia-50 dark:bg-fuchsia-950/70 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-200/80 dark:border-fuchsia-800">
              {categorical_summary.length} Discrete Columns
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categorical_summary.map((cat) => (
              <div
                key={cat.column}
                className="bg-slate-50/70 dark:bg-slate-900/60 rounded-2xl p-5 flex flex-col justify-between border border-slate-200/80 dark:border-slate-700/80 shadow-2xs hover:-translate-y-0.5 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm truncate" title={cat.column}>
                      {cat.column}
                    </span>
                    <span className="text-[10px] font-bold text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-50 dark:bg-fuchsia-950 px-2 py-0.5 rounded-md border border-fuchsia-200 dark:border-fuchsia-800">
                      {cat.unique_count} unique
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 mb-3.5">
                    <span className="text-[10px] uppercase font-black text-slate-400 block">
                      Dominant Value
                    </span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate mr-2">
                        {String(cat.top_category)}
                      </span>
                      <span className="text-xs font-mono font-black text-fuchsia-600 dark:text-fuchsia-400">
                        {cat.top_share}%
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {cat.top_values.map((v, idx) => (
                      <div key={idx} className="text-xs space-y-1">
                        <div className="flex justify-between text-slate-600 dark:text-slate-400 font-semibold">
                          <span className="truncate max-w-[150px]">{v.label}</span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{v.percentage}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-indigo-500 to-fuchsia-500 h-2 rounded-full"
                            style={{ width: `${v.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Pearson Correlation Heatmap Sub-Card */}
      {correlation?.columns && correlation.columns.length >= 2 && (
        <div className="bg-white/80 dark:bg-slate-800/75 rounded-2xl p-5 sm:p-6 space-y-4 border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                <span>Pearson Correlation Heatmap</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Linear correlation coefficients (-1.0 to +1.0) for numeric attributes.
              </p>
            </div>
            <div className="flex items-center gap-3.5 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block"></span> -1 (Inverse)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700 inline-block"></span> 0 (Neutral)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500 inline-block"></span> +1 (Direct)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center pt-1">
            <div className="lg:col-span-8 w-full bg-white/60 dark:bg-slate-900/60 rounded-2xl p-2.5 border border-slate-200/80 dark:border-slate-700/80">
              <PlotlyChart
                data={heatmapData}
                layout={heatmapLayout}
                isDark={isDark}
                title="Correlation Heatmap"
                style={{ height: '370px' }}
              />
            </div>

            <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <span className="text-[11px] font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                Strongest Associations
              </span>

              {correlation.strongest_pairs && correlation.strongest_pairs.length > 0 ? (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {correlation.strongest_pairs.map((p, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between"
                    >
                      <span className="truncate mr-2 font-bold text-slate-800 dark:text-slate-200">
                        {p.col1} &harr; {p.col2}
                      </span>
                      <span className={`font-mono font-black px-2 py-0.5 rounded-md text-[11px] shrink-0 ${
                        p.r > 0 
                          ? 'bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-800 dark:text-fuchsia-300' 
                          : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300'
                      }`}>
                        {p.r > 0 ? `+${p.r}` : p.r}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic py-2">No paired correlations found.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { BarChart3, HelpCircle, Layers, ArrowRight } from 'lucide-react';
import PlotlyChart from '../common/PlotlyChart';
import { api } from '../../api/client';

export default function Stage05EDA({ session }) {
  const [eda, setEDA] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.session_id) return;
    const fetchEDA = async () => {
      setLoading(true);
      try {
        const res = await api.getEDA(session.session_id);
        setEDA(res);
      } catch (err) {
        console.error('Failed to load EDA stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEDA();
  }, [session?.session_id]);

  if (loading) {
    return <div className="text-center py-16 text-slate-500">Calculating statistical distributions and correlations...</div>;
  }

  if (!eda) {
    return <div className="text-center py-16 text-slate-500">Could not calculate EDA metrics.</div>;
  }

  const { numeric_summary, categorical_summary, correlation } = eda;

  // Build heatmap Plotly spec if at least 2 numeric columns exist
  let heatmapData = [];
  let heatmapLayout = {};
  if (correlation?.columns && correlation.columns.length >= 2) {
    heatmapData = [{
      z: correlation.matrix,
      x: correlation.columns,
      y: correlation.columns,
      type: 'heatmap',
      colorscale: [
        [0.0, '#3b82f6'],
        [0.5, '#f8fafc'],
        [1.0, '#ef4444']
      ],
      zmin: -1,
      zmax: 1,
      hoverongaps: false
    }];
    heatmapLayout = {
      template: 'plotly_white',
      margin: { l: 80, r: 40, t: 30, b: 80 },
      font: { family: 'Inter, system-ui, sans-serif', size: 11 },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      xaxis: { tickangle: -30 },
      yaxis: { autorange: 'reversed' }
    };
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* 1. Numerical Statistics Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Numerical Attribute Distributions</h3>
            <p className="text-xs text-slate-500">
              Parametric & non-parametric central tendency, dispersion, quartiles, and skewness.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
            {numeric_summary.length} Numeric Attributes
          </span>
        </div>

        {numeric_summary.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No numeric columns found in this dataset.</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <tr>
                  <th className="p-3">Column</th>
                  <th className="p-3">Count</th>
                  <th className="p-3">Mean</th>
                  <th className="p-3">Median</th>
                  <th className="p-3">Std Dev</th>
                  <th className="p-3">Min</th>
                  <th className="p-3">25% (Q1)</th>
                  <th className="p-3">75% (Q3)</th>
                  <th className="p-3">Max</th>
                  <th className="p-3">Skewness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {numeric_summary.map((num) => (
                  <tr key={num.column} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-800 font-sans">{num.column}</td>
                    <td className="p-3 text-slate-600">{num.count.toLocaleString()}</td>
                    <td className="p-3 font-semibold text-slate-900">{num.mean}</td>
                    <td className="p-3 text-slate-800">{num.median}</td>
                    <td className="p-3 text-slate-600">{num.std}</td>
                    <td className="p-3 text-slate-600">{num.min}</td>
                    <td className="p-3 text-slate-500">{num.q25}</td>
                    <td className="p-3 text-slate-500">{num.q75}</td>
                    <td className="p-3 text-slate-600">{num.max}</td>
                    <td className="p-3 font-sans">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        Math.abs(num.skewness) < 0.5 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {num.skewness} ({num.skew_label.split(' ')[0]})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2. Categorical Distribution Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Categorical Frequency Summaries</h3>
            <p className="text-xs text-slate-500">
              Cardinality, dominant categories, and percentage share across discrete fields.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-100">
            {categorical_summary.length} Categorical Attributes
          </span>
        </div>

        {categorical_summary.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No categorical columns found in this dataset.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categorical_summary.map((cat) => (
              <div key={cat.column} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm truncate" title={cat.column}>{cat.column}</span>
                    <span className="text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                      {cat.unique_count} unique
                    </span>
                  </div>

                  <div className="mt-3 p-2.5 rounded-lg bg-white border border-slate-200/80">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Top Category</span>
                    <div className="flex items-baseline justify-between mt-0.5">
                      <span className="font-semibold text-xs text-slate-800 truncate">{String(cat.top_category)}</span>
                      <span className="text-xs font-bold text-purple-700">{cat.top_share}%</span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 block">Top Values Share</span>
                    {cat.top_values.map((v, i) => (
                      <div key={i} className="text-[11px]">
                        <div className="flex justify-between text-slate-600 mb-0.5">
                          <span className="truncate max-w-[150px]">{v.label}</span>
                          <span className="font-mono">{v.percentage}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-brand-500 h-1.5 rounded-full" style={{ width: `${v.percentage}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Pearson Correlation Heatmap */}
      {correlation?.columns && correlation.columns.length >= 2 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Pearson Correlation Matrix</h3>
              <p className="text-xs text-slate-500">
                Linear relationships between continuous attributes (-1.0 to +1.0).
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-blue-500 inline-block"></span> Negative (-1)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-200 inline-block"></span> Neutral (0)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-rose-500 inline-block"></span> Positive (+1)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2">
              <PlotlyChart
                data={heatmapData}
                layout={heatmapLayout}
                style={{ height: '380px' }}
              />
            </div>

            {/* Strongest Pairs sidebar */}
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
              <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider mb-3">
                Strongest Associations
              </h4>
              {correlation.strongest_pairs && correlation.strongest_pairs.length > 0 ? (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {correlation.strongest_pairs.map((p, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs flex items-center justify-between">
                      <div className="truncate mr-2">
                        <span className="font-semibold text-slate-800">{p.col1}</span>
                        <span className="text-slate-400 mx-1">&harr;</span>
                        <span className="font-semibold text-slate-800">{p.col2}</span>
                      </div>
                      <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] shrink-0 ${
                        p.r > 0 ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {p.r > 0 ? `+${p.r}` : p.r}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No paired correlations found.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

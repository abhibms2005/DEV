import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, AlertTriangle, Layers, ArrowRight } from 'lucide-react';
import { api } from '../../api/client';

export default function Stage07Patterns({ session }) {
  const [patterns, setPatterns] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.session_id) return;
    const fetchPatterns = async () => {
      setLoading(true);
      try {
        const res = await api.getPatterns(session.session_id);
        setPatterns(res);
      } catch (err) {
        console.error('Failed to load patterns', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatterns();
  }, [session?.session_id]);

  if (loading) {
    return <div className="text-center py-16 text-slate-500">Detecting statistical patterns and anomalies...</div>;
  }

  if (!patterns) {
    return <div className="text-center py-16 text-slate-500">Could not identify patterns for this dataset.</div>;
  }

  const { strong_correlations = [], severe_outliers = [], dominant_categories = [] } = patterns;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pattern Identification</h2>
        <p className="text-xs text-slate-500 mt-1">
          Automated rule-based detection of strong correlations, extreme outliers, and class imbalances.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 1. Strong Correlations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Strong Correlations (|r| &ge; 0.6)</h3>
            <p className="text-xs text-slate-500 mt-1">
              Paired attributes that consistently move in tandem or inverse directions.
            </p>

            <div className="mt-4 space-y-2">
              {strong_correlations.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">No strong linear correlations (|r| &ge; 0.6) detected.</p>
              ) : (
                strong_correlations.map((c, i) => (
                  <div key={i} className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>{c.col1} &harr; {c.col2}</span>
                      <span className="font-mono text-blue-700 font-bold">{c.r > 0 ? `+${c.r}` : c.r}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      {c.r > 0 ? 'Positive: As one increases, the other increases.' : 'Negative: As one increases, the other decreases.'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* 2. Severe Outliers */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Outlier Concentrations</h3>
            <p className="text-xs text-slate-500 mt-1">
              Columns with notable data points outside the 1.5x interquartile range boundaries.
            </p>

            <div className="mt-4 space-y-2">
              {severe_outliers.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">No significant numeric outliers detected.</p>
              ) : (
                severe_outliers.map((o, i) => (
                  <div key={i} className="p-3 rounded-xl bg-purple-50/50 border border-purple-100 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>{o.column}</span>
                      <span className="font-mono text-purple-700 font-bold">{o.percentage}% ({o.count})</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Valid range: [{o.lower_bound} to {o.upper_bound}]
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* 3. Class Imbalances */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Dominant Classes (&gt; 50%)</h3>
            <p className="text-xs text-slate-500 mt-1">
              Categorical attributes dominated by a single category value.
            </p>

            <div className="mt-4 space-y-2">
              {dominant_categories.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">Categories are relatively balanced across discrete fields.</p>
              ) : (
                dominant_categories.map((cat, i) => (
                  <div key={i} className="p-3 rounded-xl bg-amber-50/50 border border-amber-100 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>{cat.column}</span>
                      <span className="font-mono text-amber-800 font-bold">{cat.top_share}%</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Category <strong>"{String(cat.top_category)}"</strong> represents {cat.top_share}% of all rows.
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

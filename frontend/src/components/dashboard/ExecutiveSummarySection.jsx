import React from 'react';
import { 
  Database, ShieldAlert, TrendingUp, 
  Sparkles, AlertTriangle, Layers, Zap 
} from 'lucide-react';

export default function ExecutiveSummarySection({ summaryData, patternsData }) {
  const summary = summaryData?.summary || {};
  const patterns = patternsData || {};
  const { strong_correlations = [], severe_outliers = [], dominant_categories = [] } = patterns;

  const summaryThemes = [
    { 
      key: 'overview', 
      title: 'Dataset Overview', 
      icon: Database, 
      borderStyle: 'border-t-4 border-t-indigo-500',
      iconBox: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/70',
    },
    { 
      key: 'health_and_cleaning', 
      title: 'Data Health & Cleaning', 
      icon: ShieldAlert, 
      borderStyle: 'border-t-4 border-t-emerald-500',
      iconBox: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/70',
    },
    { 
      key: 'trends_and_relationships', 
      title: 'Key Trends & Relationships', 
      icon: TrendingUp, 
      borderStyle: 'border-t-4 border-t-cyan-500',
      iconBox: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/70',
    },
    { 
      key: 'notable_anomalies', 
      title: 'Notable Anomalies', 
      icon: Sparkles, 
      borderStyle: 'border-t-4 border-t-fuchsia-500',
      iconBox: 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-50 dark:bg-fuchsia-950/70',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. TOP BAND: PLAIN-ENGLISH INSIGHTS (2×2 BENTO GRID) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            <span>Strategic plain-English findings</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {summaryThemes.map(({ key, title, icon: Icon, borderStyle, iconBox }) => {
            const item = summary[key];
            if (!item) return null;

            return (
              <div
                key={key}
                className={`bg-white dark:bg-slate-800/75 rounded-2xl p-5 md:p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm ${borderStyle} flex flex-col justify-between hover:-translate-y-0.5 transition-all`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-3.5">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBox} shadow-sm`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                      {item.title || title}
                    </h3>
                  </div>

                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-1">
                    {item.bullets.map((bullet, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0 mt-2"></span>
                        <span
                          dangerouslySetInnerHTML={{
                            __html: bullet
                              .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900 dark:text-white">$1</strong>')
                              .replace(/\$r\s*=\s*(.*?)\$/g, '<code class="font-mono px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950 rounded text-indigo-700 dark:text-indigo-300 font-black text-xs border border-indigo-200 dark:border-indigo-800">r = $1</code>')
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. BOTTOM BAND: DETECTED PATTERNS & OUTLIERS (3-COLUMN HORIZONTAL GRID) */}
      <div className="pt-6 border-t border-slate-200/70 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Detected Statistical Patterns &amp; Outliers</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Column 1: Strong Correlations */}
          <div className="bg-white dark:bg-slate-800/75 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 border-l-4 border-l-indigo-500 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-500" />
                  Strong Correlations (|r| &ge; 0.6)
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {strong_correlations.length} Pairs
                </span>
              </div>

              {strong_correlations.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  No strong linear associations (|r| &ge; 0.6) detected.
                </p>
              ) : (
                <div className="space-y-3 mt-3">
                  {strong_correlations.slice(0, 4).map((c, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 text-xs flex items-center justify-between gap-3">
                      <span className="font-bold text-slate-800 dark:text-slate-200 truncate flex-1">
                        {c.col1} &harr; {c.col2}
                      </span>

                      {/* Glowing Strength Bar */}
                      <div className="w-16 bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden shrink-0">
                        <div 
                          className="bg-gradient-to-r from-cyan-500 to-indigo-600 h-1.5 rounded-full" 
                          style={{ width: `${Math.min(100, Math.abs(c.r) * 100)}%` }}
                        ></div>
                      </div>

                      <span className="font-mono font-black text-indigo-600 dark:text-indigo-400 text-xs shrink-0">
                        {c.r > 0 ? `+${c.r}` : c.r}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Severe Outliers */}
          <div className="bg-white dark:bg-slate-800/75 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 border-l-4 border-l-rose-500 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  Outlier Concentrations (IQR)
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                  {severe_outliers.length} Fields
                </span>
              </div>

              {severe_outliers.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  All numeric values fall within expected statistical boundaries.
                </p>
              ) : (
                <div className="space-y-3 mt-3">
                  {severe_outliers.slice(0, 4).map((o, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                        <span className="truncate">{o.column}</span>
                        <span className="font-mono text-rose-600 dark:text-rose-400 font-black shrink-0">
                          {o.percentage}% ({o.count})
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 font-mono">
                        Expected fence: [{o.lower_bound} to {o.upper_bound}]
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Column 3: Class Imbalance */}
          <div className="bg-white dark:bg-slate-800/75 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 border-l-4 border-l-amber-500 shadow-sm flex flex-col justify-between hover:-translate-y-0.5 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-extrabold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-500" />
                  Dominant Categories (&gt;50%)
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  {dominant_categories.length} Fields
                </span>
              </div>

              {dominant_categories.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  Discrete categories are relatively balanced.
                </p>
              ) : (
                <div className="space-y-3 mt-3">
                  {dominant_categories.slice(0, 4).map((cat, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                        <span className="truncate">{cat.column}</span>
                        <span className="font-mono text-amber-700 dark:text-amber-400 font-black shrink-0">
                          {cat.top_share}%
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 block mt-1 truncate">
                        Dominant: <strong className="text-slate-800 dark:text-slate-200">"{String(cat.top_category)}"</strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

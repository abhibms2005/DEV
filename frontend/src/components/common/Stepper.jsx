import React from 'react';
import { 
  Upload, Table, ShieldCheck, Wand2, 
  BarChart3, LineChart, Sparkles, FileText, Download, Check
} from 'lucide-react';

export const STAGES = [
  { id: 1, key: 'upload', title: 'Upload', desc: 'File Ingestion', icon: Upload },
  { id: 2, key: 'preview', title: 'Data Preview', desc: 'Dataset KPIs & Table', icon: Table },
  { id: 3, key: 'quality', title: 'Data Quality', desc: 'Health Score & Audit', icon: ShieldCheck },
  { id: 4, key: 'cleaning', title: 'Data Cleaning', desc: 'Auto & Granular Fixes', icon: Wand2 },
  { id: 5, key: 'eda', title: 'EDA Statistics', desc: 'Stats & Correlations', icon: BarChart3 },
  { id: 6, key: 'charts', title: 'Visualizations', desc: 'Smart & Custom Charts', icon: LineChart },
  { id: 7, key: 'patterns', title: 'Pattern Detection', desc: 'Anomalies & Trends', icon: Sparkles },
  { id: 8, key: 'summary', title: 'Executive Summary', desc: 'Plain-English Takeaways', icon: FileText },
  { id: 9, key: 'export', title: 'Report & Export', desc: 'Clean Data & HTML Report', icon: Download },
];

export default function Stepper({ activeStage, onSelectStage, session }) {
  return (
    <div className="bg-white border-b border-slate-200 px-4 py-3 shadow-2xs overflow-x-auto">
      <div className="max-w-7xl mx-auto flex items-center justify-between min-w-[850px] gap-1">
        {STAGES.map((stage) => {
          const Icon = stage.icon;
          const isActive = activeStage === stage.id;
          const isUnlocked = stage.id === 1 || !!session;
          const isCompleted = session && activeStage > stage.id;

          return (
            <button
              key={stage.id}
              onClick={() => isUnlocked && onSelectStage(stage.id)}
              disabled={!isUnlocked}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all ${
                isActive
                  ? 'bg-brand-50 border border-brand-200 text-brand-700 shadow-2xs font-semibold'
                  : isUnlocked
                  ? 'hover:bg-slate-50 text-slate-700 font-medium'
                  : 'opacity-40 cursor-not-allowed text-slate-400'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 text-xs transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white font-bold'
                    : isCompleted
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <div className="leading-tight">
                <div className="text-xs font-semibold whitespace-nowrap">{stage.title}</div>
                <div className="text-[10px] text-slate-500 hidden xl:block whitespace-nowrap">{stage.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

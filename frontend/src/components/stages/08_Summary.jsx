import React, { useState, useEffect } from 'react';
import { FileText, Database, ShieldAlert, TrendingUp, Sparkles } from 'lucide-react';
import { api } from '../../api/client';

export default function Stage08Summary({ session }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.session_id) return;
    const fetchSummary = async () => {
      setLoading(true);
      try {
        const res = await api.getSummary(session.session_id);
        setSummary(res.summary);
      } catch (err) {
        console.error('Failed to load plain-English summary', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [session?.session_id]);

  if (loading) {
    return <div className="text-center py-16 text-slate-500">Synthesizing executive analytical summary...</div>;
  }

  if (!summary) {
    return <div className="text-center py-16 text-slate-500">Could not generate executive summary.</div>;
  }

  const sections = [
    { key: 'overview', icon: Database, color: 'text-brand-600 bg-brand-50 border-brand-200' },
    { key: 'health_and_cleaning', icon: ShieldAlert, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    { key: 'trends_and_relationships', icon: TrendingUp, color: 'text-blue-600 bg-blue-50 border-blue-200' },
    { key: 'notable_anomalies', icon: Sparkles, color: 'text-purple-600 bg-purple-50 border-purple-200' },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Executive Analytical Summary</h2>
        <p className="text-xs text-slate-500 mt-1">
          Plain-English analytical takeaways generated deterministically from dataset statistics for non-technical stakeholders.
        </p>
      </div>

      <div className="space-y-6">
        {sections.map(({ key, icon: Icon, color }) => {
          const item = summary[key];
          if (!item) return null;

          return (
            <div key={key} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-slate-900 text-base">{item.title}</h3>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                {item.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-1.5"></span>
                    <span
                      dangerouslySetInnerHTML={{
                        __html: b
                          .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
                          .replace(/\$r\s*=\s*(.*?)\$/g, '<code class="font-mono px-1 py-0.5 bg-slate-100 rounded text-slate-800">r = $1</code>')
                      }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

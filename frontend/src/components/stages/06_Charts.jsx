import React, { useState, useEffect } from 'react';
import { LineChart, BarChart2, Sparkles, SlidersHorizontal, RefreshCw, AlertCircle } from 'lucide-react';
import PlotlyChart from '../common/PlotlyChart';
import { api } from '../../api/client';

export default function Stage06Charts({ session }) {
  const [activeTab, setActiveTab] = useState('automated'); // 'automated' or 'custom'
  const [charts, setCharts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Custom Chart Builder state
  const [customChartType, setCustomChartType] = useState('bar');
  const [customX, setCustomX] = useState('');
  const [customY, setCustomY] = useState('');
  const [customColor, setCustomColor] = useState('');
  const [customAgg, setCustomAgg] = useState('none');
  const [customSpec, setCustomSpec] = useState(null);
  const [customLoading, setCustomLoading] = useState(false);
  const [customError, setCustomError] = useState(null);

  const columns = Object.keys(session?.column_types || {});

  // Fetch Automated Charts
  useEffect(() => {
    if (!session?.session_id) return;
    const fetchCharts = async () => {
      setLoading(true);
      try {
        const res = await api.getAutomatedCharts(session.session_id);
        setCharts(res.charts || []);
        if (columns.length > 0) {
          setCustomX(columns[0]);
          if (columns.length > 1) setCustomY(columns[1]);
        }
      } catch (err) {
        console.error('Failed to load automated charts', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCharts();
  }, [session?.session_id]);

  // Generate Custom Chart
  const handleGenerateCustom = async () => {
    if (!customX) return;
    setCustomLoading(true);
    setCustomError(null);
    try {
      const payload = {
        chart_type: customChartType,
        x_col: customX,
        y_col: customY || null,
        color_col: customColor || null,
        agg_func: customAgg
      };
      const res = await api.getCustomChart(session.session_id, payload);
      setCustomSpec(res.spec);
    } catch (err) {
      console.error(err);
      setCustomError(err.response?.data?.detail || 'Failed to render custom chart.');
    } finally {
      setCustomLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 gap-6 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('automated')}
          className={`pb-3 flex items-center gap-2 transition-colors ${
            activeTab === 'automated'
              ? 'border-b-2 border-brand-600 text-brand-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-brand-500" />
          <span>Automated Smart Charts ({charts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('custom')}
          className={`pb-3 flex items-center gap-2 transition-colors ${
            activeTab === 'custom'
              ? 'border-b-2 border-brand-600 text-brand-600'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 text-purple-500" />
          <span>Custom Interactive Chart Builder</span>
        </button>
      </div>

      {/* Tab 1: Automated Smart Charts */}
      {activeTab === 'automated' && (
        <div>
          {loading ? (
            <div className="text-center py-16 text-slate-500">Generating automated Plotly visualizations...</div>
          ) : charts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
              No suitable charts could be synthesized automatically for this schema.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {charts.map((chart) => (
                <div key={chart.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-extrabold text-slate-900 text-sm tracking-tight">{chart.title}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 text-brand-700 border border-brand-100">
                        {chart.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">{chart.description}</p>
                  </div>

                  <div className="w-full bg-slate-50/50 rounded-xl p-2 border border-slate-100">
                    <PlotlyChart
                      data={chart.spec.data}
                      layout={chart.spec.layout}
                      style={{ height: '340px' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Custom Interactive Chart Builder */}
      {activeTab === 'custom' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Builder Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-brand-600" />
              <span>Chart Configuration</span>
            </h3>

            {/* Chart Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Chart Type</label>
              <select
                value={customChartType}
                onChange={(e) => setCustomChartType(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 font-medium"
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="scatter">Scatter Plot</option>
                <option value="histogram">Distribution Histogram</option>
                <option value="box">Box Plot (Outliers & Quartiles)</option>
                <option value="pie">Pie / Donut Chart</option>
              </select>
            </div>

            {/* X Axis */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">X-Axis Column</label>
              <select
                value={customX}
                onChange={(e) => setCustomX(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 font-medium"
              >
                {columns.map((c) => (
                  <option key={c} value={c}>{c} ({session?.column_types[c]})</option>
                ))}
              </select>
            </div>

            {/* Y Axis (Optional for histogram/pie) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Y-Axis Column {customChartType === 'histogram' || customChartType === 'pie' ? '(Optional)' : ''}
              </label>
              <select
                value={customY}
                onChange={(e) => setCustomY(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 font-medium"
              >
                <option value="">-- None (Count frequency) --</option>
                {columns.map((c) => (
                  <option key={c} value={c}>{c} ({session?.column_types[c]})</option>
                ))}
              </select>
            </div>

            {/* Aggregation Function */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Aggregation Function</label>
              <select
                value={customAgg}
                onChange={(e) => setCustomAgg(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 font-medium"
              >
                <option value="none">None (Raw points)</option>
                <option value="sum">Sum</option>
                <option value="mean">Average (Mean)</option>
                <option value="median">Median</option>
                <option value="count">Count Records</option>
                <option value="min">Minimum</option>
                <option value="max">Maximum</option>
              </select>
            </div>

            <button
              onClick={handleGenerateCustom}
              disabled={customLoading || !customX}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
            >
              {customLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <BarChart2 className="w-4 h-4" />}
              <span>Render Custom Visualization</span>
            </button>
          </div>

          {/* Chart Display Area */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-center min-h-[420px]">
            {customError && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs mb-4 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>{customError}</span>
              </div>
            )}

            {customSpec ? (
              <PlotlyChart
                data={customSpec.data}
                layout={customSpec.layout}
                style={{ height: '420px' }}
              />
            ) : (
              <div className="text-center text-slate-400 py-16">
                <BarChart2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="font-semibold text-slate-700 text-sm">Select attributes and click "Render Custom Visualization"</p>
                <p className="text-xs text-slate-400 mt-1">
                  Dynamic Plotly rendering with full interactive zoom, pan, and hover inspection.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

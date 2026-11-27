import React, { useState } from 'react';
import { Sparkles, SlidersHorizontal, RefreshCw, BarChart2 } from 'lucide-react';
import PlotlyChart from '../common/PlotlyChart';
import { api } from '../../api/client';

export default function VisualizationsSection({ session, chartsData, isDark }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('automated'); // 'automated' or 'custom'

  const columns = Object.keys(session?.column_types || {});
  const [customChartType, setCustomChartType] = useState('bar');
  const [customX, setCustomX] = useState(columns[0] || '');
  const [customY, setCustomY] = useState(columns[1] || '');
  const [customColor, setCustomColor] = useState('');
  const [customAgg, setCustomAgg] = useState('none');
  const [customSpec, setCustomSpec] = useState(null);
  const [customLoading, setCustomLoading] = useState(false);
  const [customError, setCustomError] = useState(null);

  const charts = chartsData?.charts || [];
  const categories = ['All', 'Numeric Distribution', 'Categorical Breakdown', 'Relationship', 'Temporal Trend'];
  const filteredCharts = selectedCategory === 'All' 
    ? charts 
    : charts.filter(c => c.category?.toLowerCase().includes(selectedCategory.toLowerCase()) || c.title?.toLowerCase().includes(selectedCategory.toLowerCase()));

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
      setCustomError(err.response?.data?.detail || 'Failed to generate custom chart.');
    } finally {
      setCustomLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Showing automated interactive Plotly visualizations with zoom &bull; PNG export supported
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 self-start sm:self-auto text-xs font-bold shadow-2xs">
          <button
            onClick={() => setActiveTab('automated')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'automated'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
            <span>Automated Charts ({charts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('custom')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
              activeTab === 'custom'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-fuchsia-200" />
            <span>Custom Builder</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Automated Gallery with Category Filters */}
      {activeTab === 'automated' && (
        <div className="space-y-5">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap font-bold text-xs ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 border border-slate-200/80 dark:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* 2-Column Bento Grid of Charts (Zero flickering: viewport={{ once: true }}) */}
          {filteredCharts.length === 0 ? (
            <div className="bg-white/80 dark:bg-slate-800/75 rounded-2xl p-10 text-center text-slate-400 text-xs border border-slate-200/80 dark:border-slate-800">
              No visualizations matched the selected category filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredCharts.map((chart) => (
                <div
                  key={chart.id}
                  className="bg-white/80 dark:bg-slate-800/75 rounded-2xl p-5 md:p-6 flex flex-col justify-between border border-slate-200/90 dark:border-slate-800 shadow-sm hover:-translate-y-0.5 transition-all"
                >
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="font-black text-slate-900 dark:text-white text-xs sm:text-sm truncate mr-2">
                        {chart.title}
                      </h4>
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shrink-0">
                        {chart.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {chart.description}
                    </p>
                  </div>

                  <div className="w-full bg-slate-50/70 dark:bg-slate-900/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80">
                    <PlotlyChart
                      data={chart.spec.data}
                      layout={chart.spec.layout}
                      isDark={isDark}
                      title={chart.title}
                      style={{ height: '330px' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Custom Chart Studio */}
      {activeTab === 'custom' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-4 bg-white/80 dark:bg-slate-800/75 rounded-2xl p-6 space-y-4 border border-slate-200/90 dark:border-slate-800 shadow-sm">
            <h3 className="font-black text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-fuchsia-600" />
              <span>Chart Parameters</span>
            </h3>

            <div>
              <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                Chart Type
              </label>
              <select
                value={customChartType}
                onChange={(e) => setCustomChartType(e.target.value)}
                className="w-full text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 text-slate-800 dark:text-slate-200 shadow-2xs"
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="scatter">Scatter Plot</option>
                <option value="histogram">Distribution Histogram</option>
                <option value="box">Box Plot (Outliers)</option>
                <option value="pie">Pie / Donut Chart</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                X-Axis Column
              </label>
              <select
                value={customX}
                onChange={(e) => setCustomX(e.target.value)}
                className="w-full text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 text-slate-800 dark:text-slate-200 shadow-2xs"
              >
                {columns.map((c) => (
                  <option key={c} value={c}>{c} ({session?.column_types[c]})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                Y-Axis Column {customChartType === 'histogram' || customChartType === 'pie' ? '(Optional)' : ''}
              </label>
              <select
                value={customY}
                onChange={(e) => setCustomY(e.target.value)}
                className="w-full text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 text-slate-800 dark:text-slate-200 shadow-2xs"
              >
                <option value="">-- None (Count frequency) --</option>
                {columns.map((c) => (
                  <option key={c} value={c}>{c} ({session?.column_types[c]})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1">
                Aggregation Function
              </label>
              <select
                value={customAgg}
                onChange={(e) => setCustomAgg(e.target.value)}
                className="w-full text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2.5 text-slate-800 dark:text-slate-200 shadow-2xs"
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
              className="w-full py-2.5 px-4 rounded-xl font-black text-xs text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:opacity-95 shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {customLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <BarChart2 className="w-3.5 h-3.5" />}
              <span>Render Custom Visualization</span>
            </button>
          </div>

          {/* Chart View */}
          <div className="lg:col-span-8 bg-white/80 dark:bg-slate-800/75 rounded-2xl p-6 flex flex-col justify-center min-h-[390px] border border-slate-200/90 dark:border-slate-800 shadow-sm">
            {customError && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs mb-3">
                {customError}
              </div>
            )}

            {customSpec ? (
              <PlotlyChart
                data={customSpec.data}
                layout={customSpec.layout}
                isDark={isDark}
                title="Custom Visualization"
                style={{ height: '360px' }}
              />
            ) : (
              <div className="text-center text-slate-400 py-12">
                <BarChart2 className="w-12 h-12 text-indigo-300 dark:text-indigo-800 mx-auto mb-2.5" />
                <p className="font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
                  Select attributes and click "Render Custom Visualization"
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Interactive Plotly visual with zoom, pan, hover inspection, and PNG export.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

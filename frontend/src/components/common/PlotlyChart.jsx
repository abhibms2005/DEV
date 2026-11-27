import React, { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { Maximize2, Minimize2, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const VIBRANT_PALETTE = [
  '#6366F1', // Electric Indigo
  '#06B6D4', // Vivid Cyan
  '#EC4899', // Hot Pink
  '#10B981', // Emerald
  '#F59E0B', // Warm Amber
  '#8B5CF6', // Royal Violet
  '#F43F5E', // Rose
];

export default function PlotlyChart({
  data = [],
  layout = {},
  config = {},
  style = {},
  className = '',
  title = '',
  isDark = false,
  showFullscreenButton = true,
}) {
  const containerRef = useRef(null);
  const modalContainerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Merge layout with theme & high-DPI font styling
  const buildThemedLayout = (baseLayout, forFullscreen = false) => {
    const textColor = isDark ? '#e2e8f0' : '#1e293b';
    const gridColor = isDark ? '#334155' : '#f1f5f9';

    return {
      template: 'plotly_white',
      colorway: VIBRANT_PALETTE,
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: {
        family: 'Plus Jakarta Sans, system-ui, sans-serif',
        size: forFullscreen ? 13 : 11,
        color: textColor,
      },
      hoverlabel: {
        bgcolor: isDark ? '#0f172a' : '#ffffff',
        bordercolor: isDark ? '#475569' : '#cbd5e1',
        font: {
          family: 'JetBrains Mono, monospace',
          size: 11,
          color: textColor,
        },
      },
      xaxis: {
        gridcolor: gridColor,
        zerolinecolor: gridColor,
        tickfont: { color: isDark ? '#94a3b8' : '#64748b' },
        ...baseLayout.xaxis,
      },
      yaxis: {
        gridcolor: gridColor,
        zerolinecolor: gridColor,
        tickfont: { color: isDark ? '#94a3b8' : '#64748b' },
        ...baseLayout.yaxis,
      },
      autosize: true,
      margin: forFullscreen 
        ? { l: 70, r: 40, t: 60, b: 70 }
        : { l: 50, r: 25, t: 35, b: 45, ...(baseLayout.margin || {}) },
      ...baseLayout,
    };
  };

  const defaultConfig = {
    responsive: true,
    displayModeBar: true,
    modeBarButtonsToRemove: ['lasso2d', 'select2d'],
    displaylogo: false,
    toImageButtonOptions: {
      format: 'png',
      filename: title ? `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_chart` : 'smartdata_chart',
      scale: 3, // High DPI export
    },
    ...config,
  };

  // Render inline plot
  useEffect(() => {
    if (!containerRef.current) return;

    const finalLayout = buildThemedLayout(layout, false);
    Plotly.react(containerRef.current, data, finalLayout, defaultConfig);

    const handleResize = () => {
      if (containerRef.current) {
        Plotly.Plots.resize(containerRef.current);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, layout, isDark]);

  // Clean up inline plot on unmount
  useEffect(() => {
    return () => {
      if (containerRef.current) {
        Plotly.purge(containerRef.current);
      }
    };
  }, []);

  // Render fullscreen modal plot
  useEffect(() => {
    if (!isFullscreen || !modalContainerRef.current) return;

    const finalLayout = buildThemedLayout(layout, true);
    Plotly.react(modalContainerRef.current, data, finalLayout, defaultConfig);

    const handleResize = () => {
      if (modalContainerRef.current) {
        Plotly.Plots.resize(modalContainerRef.current);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (modalContainerRef.current) {
        Plotly.purge(modalContainerRef.current);
      }
    };
  }, [isFullscreen, data, layout, isDark]);

  return (
    <div className="relative group/chart w-full">
      {/* Top right quick actions */}
      {showFullscreenButton && (
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1 opacity-0 group-hover/chart:opacity-100 transition-opacity">
          <button
            onClick={() => setIsFullscreen(true)}
            className="p-1.5 rounded-lg bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 shadow-xs border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
            title="Expand Fullscreen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Chart Canvas */}
      <div
        ref={containerRef}
        className={`w-full overflow-hidden ${className}`}
        style={{ minHeight: '340px', ...style }}
      />

      {/* Fullscreen Modal View */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-5xl h-[85vh] p-6 flex flex-col shadow-2xl relative"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-brand-500 animate-pulse"></span>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    {title || 'High-Resolution Visualization'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 w-full pt-4 min-h-0">
                <div ref={modalContainerRef} className="w-full h-full" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

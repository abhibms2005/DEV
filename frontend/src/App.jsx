import React, { useState, useEffect } from 'react';

import PersistentHeader from './components/common/PersistentHeader';
import QuickJumpNav from './components/common/QuickJumpNav';
import SectionBox from './components/common/SectionBox';
import Stage01Upload from './components/stages/01_Upload';
import CommandHero from './components/dashboard/CommandHero';
import ExecutiveSummarySection from './components/dashboard/ExecutiveSummarySection';
import DataExplorerSection from './components/dashboard/DataExplorerSection';
import EDASection from './components/dashboard/EDASection';
import VisualizationsSection from './components/dashboard/VisualizationsSection';
import ExportSection from './components/dashboard/ExportSection';

import { fireCelebrationConfetti } from './components/common/confetti';
import { api } from './api/client';

export default function App() {
  const [session, setSession] = useState(null);
  const [qualityData, setQualityData] = useState(null);
  const [edaData, setEdaData] = useState(null);
  const [chartsData, setChartsData] = useState(null);
  const [patternsData, setPatternsData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);

  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [cleaningDiff, setCleaningDiff] = useState(null);

  // Theme state: defaults to clean light mode, supports dark mode
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('smartdata_theme') === 'dark';
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('smartdata_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('smartdata_theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  // Parallel Data Loading Engine: loads all analytical bands simultaneously via Promise.all
  const loadAllDashboardData = async (sessionId) => {
    setIsLoadingAll(true);
    try {
      const [qualityRes, edaRes, chartsRes, patternsRes, summaryRes] = await Promise.all([
        api.getQuality(sessionId).catch(err => { console.error('Quality err', err); return null; }),
        api.getEDA(sessionId).catch(err => { console.error('EDA err', err); return null; }),
        api.getAutomatedCharts(sessionId).catch(err => { console.error('Charts err', err); return null; }),
        api.getPatterns(sessionId).catch(err => { console.error('Patterns err', err); return null; }),
        api.getSummary(sessionId).catch(err => { console.error('Summary err', err); return null; }),
      ]);

      setQualityData(qualityRes);
      setEdaData(edaRes);
      setChartsData(chartsRes);
      setPatternsData(patternsRes);
      setSummaryData(summaryRes);
    } catch (err) {
      console.error('Parallel load failed', err);
    } finally {
      setIsLoadingAll(false);
    }
  };

  // Upload handler
  const handleUploadSuccess = (uploadData) => {
    setSession(uploadData);
    setCleaningDiff(null);
    loadAllDashboardData(uploadData.session_id);
  };

  // One-Click Auto-Clean handler with celebratory confetti
  const handleAutoClean = async () => {
    if (!session?.session_id || isCleaning) return;
    setIsCleaning(true);
    try {
      const res = await api.autoClean(session.session_id);
      setCleaningDiff(res.diff);
      setSession(prev => ({
        ...prev,
        total_rows: res.total_rows,
        total_columns: res.total_columns,
        column_types: res.column_types
      }));
      await loadAllDashboardData(session.session_id);
      fireCelebrationConfetti();
    } catch (err) {
      console.error('Auto clean failed', err);
    } finally {
      setIsCleaning(false);
    }
  };

  // Granular clean handler
  const handleGranularClean = async (cleaningParams) => {
    if (!session?.session_id || isCleaning) return;
    setIsCleaning(true);
    try {
      const res = await api.granularClean(session.session_id, cleaningParams);
      setCleaningDiff(res.diff);
      setSession(prev => ({
        ...prev,
        total_rows: res.total_rows,
        total_columns: res.total_columns,
        column_types: res.column_types
      }));
      await loadAllDashboardData(session.session_id);
      fireCelebrationConfetti();
    } catch (err) {
      console.error('Granular clean failed', err);
    } finally {
      setIsCleaning(false);
    }
  };

  // Reset dataset to raw upload state
  const handleResetToRaw = async () => {
    if (!session?.session_id || isResetting) return;
    setIsResetting(true);
    try {
      const res = await api.resetDataset(session.session_id);
      setCleaningDiff(null);
      setSession(prev => ({
        ...prev,
        total_rows: res.total_rows,
        total_columns: res.total_columns,
        column_types: res.column_types
      }));
      await loadAllDashboardData(session.session_id);
    } catch (err) {
      console.error('Reset failed', err);
    } finally {
      setIsResetting(false);
    }
  };

  // Switch / Upload new file
  const handleUploadNew = () => {
    setSession(null);
    setQualityData(null);
    setEdaData(null);
    setChartsData(null);
    setPatternsData(null);
    setSummaryData(null);
    setCleaningDiff(null);
  };

  return (
    <div className={`min-h-screen flex flex-col relative w-full overflow-x-clip transition-colors duration-300 ${
      isDark ? 'aurora-bg-dark text-slate-100' : 'aurora-bg-light text-slate-800'
    }`}>
      {/* Slow-Drifting Ambient Aurora Orbs (Fixed background depth with GPU transforms) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/15 dark:bg-indigo-500/25 rounded-full blur-3xl animate-aurora-1" />
        <div className="absolute top-1/4 -right-24 w-96 h-96 bg-fuchsia-500/15 dark:bg-fuchsia-500/20 rounded-full blur-3xl animate-aurora-2" />
        <div className="absolute top-2/3 -left-20 w-80 h-80 bg-cyan-400/15 dark:bg-cyan-400/20 rounded-full blur-3xl animate-aurora-2" />
        <div className="absolute -bottom-24 right-1/4 w-96 h-96 bg-amber-400/10 dark:bg-emerald-500/15 rounded-full blur-3xl animate-aurora-1" />
      </div>

      {/* Persistent Quick-Action Header */}
      <PersistentHeader
        session={session}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onUploadNew={handleUploadNew}
      />

      {/* Docked Sticky Secondary Sub-Header Navigation (Sticky top-14) */}
      {session && <QuickJumpNav />}

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {!session ? (
          /* Empty State: Overhauled Vibrant Landing Page & Upload Portal */
          <Stage01Upload onUploadSuccess={handleUploadSuccess} />
        ) : (
          /* Well-Spaced SectionBox Dashboard Workspace */
          <div className="space-y-10 md:space-y-12 pb-16">
            {/* Module 01: Command & Health */}
            <SectionBox
              id="section-hero"
              number="01"
              color="indigo"
              title="Command & Health Score"
              subtitle="Live dataset dimensions, structural integrity rating, and one-click automated cleaning"
              statusBadge={session ? `${session.total_rows.toLocaleString()} Records × ${session.total_columns} Cols` : null}
            >
              <CommandHero
                session={session}
                qualityData={qualityData}
                onAutoClean={handleAutoClean}
                onGranularClean={handleGranularClean}
                onResetToRaw={handleResetToRaw}
                isCleaning={isCleaning}
                isResetting={isResetting}
                cleaningDiff={cleaningDiff}
              />
            </SectionBox>

            {/* Module 02: Executive Summary & Patterns */}
            <SectionBox
              id="section-summary"
              number="02"
              color="violet"
              title="Executive Summary & Statistical Patterns"
              subtitle="Synthesized plain-English takeaways and detected distribution anomalies"
              statusBadge="4 Insights • Statistical Radar"
            >
              <ExecutiveSummarySection
                summaryData={summaryData}
                patternsData={patternsData}
              />
            </SectionBox>

            {/* Module 03: Data Explorer & Quality Audit */}
            <SectionBox
              id="section-explorer"
              number="03"
              color="cyan"
              title="Data Explorer & Quality Audit"
              subtitle="Searchable paginated dataset datagrid and column-by-column completeness audit"
              statusBadge={session ? `${session.total_rows.toLocaleString()} Rows` : null}
            >
              <DataExplorerSection
                session={session}
                qualityData={qualityData}
              />
            </SectionBox>

            {/* Module 04: EDA & Correlations */}
            <SectionBox
              id="section-eda"
              number="04"
              color="emerald"
              title="Exploratory Data Analysis & Correlations"
              subtitle="Parametric distribution stats, skewness metrics, and interactive Pearson heatmap"
              statusBadge={edaData?.numeric_summary ? `${edaData.numeric_summary.length} Numeric Fields` : null}
            >
              <EDASection
                edaData={edaData}
                isDark={isDark}
              />
            </SectionBox>

            {/* Module 05: Visualizations & Custom Studio */}
            <SectionBox
              id="section-charts"
              number="05"
              color="fuchsia"
              title="Visualizations & Custom Chart Studio"
              subtitle="Interactive high-DPI Plotly charts with fullscreen zoom and custom exploratory builder"
              statusBadge={chartsData?.charts ? `${chartsData.charts.length} Auto Visualizations` : null}
            >
              <VisualizationsSection
                session={session}
                chartsData={chartsData}
                isDark={isDark}
              />
            </SectionBox>

            {/* Module 06: Export Dock */}
            <SectionBox
              id="section-export"
              number="06"
              color="amber"
              title="Export Dock & Downloadable Artifacts"
              subtitle="Download cleansed datasets in CSV or Excel format and generate printable reports"
              statusBadge="CSV • XLSX • PDF Report"
            >
              <ExportSection
                session={session}
              />
            </SectionBox>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400 relative z-10">
        SmartData Analytics &bull; 100% Dynamic Schema Ingestion &bull; Automated Deterministic Statistical Engine
      </footer>
    </div>
  );
}

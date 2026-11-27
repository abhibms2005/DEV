import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, FileSpreadsheet, AlertCircle, 
  Loader2, Layers, Check, Database, ShieldCheck, 
  Cpu, Sparkles, Wand2, BarChart3, LineChart, 
  FileText, ArrowRight, Activity, Zap
} from 'lucide-react';
import { api } from '../../api/client';

export default function Stage01Upload({ onUploadSuccess }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Multi-sheet workbook selector dialog
  const [sheetModalOpen, setSheetModalOpen] = useState(false);
  const [availableSheets, setAvailableSheets] = useState([]);
  const [chosenSheet, setChosenSheet] = useState('');

  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = async (file) => {
    setError(null);
    const validExtensions = ['.csv', '.xlsx', '.xls'];
    const lowerName = file.name.toLowerCase();
    const isValid = validExtensions.some(ext => lowerName.endsWith(ext));

    if (!isValid) {
      setError('Unsupported file type. Please upload a .csv, .xlsx, or .xls file.');
      return;
    }

    setSelectedFile(file);

    // If Excel, inspect for multiple sheets
    if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
      setIsLoading(true);
      try {
        const inspectRes = await api.inspectSheets(file);
        if (inspectRes.sheets && inspectRes.sheets.length > 1) {
          setAvailableSheets(inspectRes.sheets);
          setChosenSheet(inspectRes.sheets[0]);
          setSheetModalOpen(true);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Could not inspect sheets, continuing with direct upload', err);
      }
      setIsLoading(false);
    }

    // Direct upload
    executeUpload(file, null);
  };

  const executeUpload = async (file, sheetName) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.uploadDataset(file, sheetName);
      setSheetModalOpen(false);
      onUploadSuccess(result);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || err.message || 'Failed to upload and process dataset.');
    } finally {
      setIsLoading(false);
    }
  };

  // 6-Node Pipeline steps
  const pipelineSteps = [
    { num: '01', title: 'Ingest', desc: 'CSV, XLSX, XLS', icon: Database, color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
    { num: '02', title: 'Audit', desc: 'Quality & Completeness', icon: Activity, color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20' },
    { num: '03', title: 'Auto-Clean', desc: '1-Click Dups & Imputation', icon: Wand2, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    { num: '04', title: 'Statistical EDA', desc: 'Parametric & Skewness', icon: BarChart3, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    { num: '05', title: 'Plotly Charts', desc: 'Automatic Visualizations', icon: LineChart, color: 'text-fuchsia-500 bg-fuchsia-500/10 border-fuchsia-500/20' },
    { num: '06', title: 'Report Dock', desc: 'Printable HTML / PDF', icon: FileText, color: 'text-rose-500 bg-rose-500/10 border-rose-500/20' },
  ];

  // 6-Card Bento Features with static styling lookups (no dynamic interpolation!)
  const bentoFeatures = [
    {
      title: '100% Dynamic Engine',
      desc: 'Never assumes fixed column names. Differentiates true dates from integers and auto-detects encodings.',
      icon: Cpu,
      badge: 'Zero Hardcoding',
      borderStyle: 'border-t-4 border-t-indigo-500',
      iconBoxStyle: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
      badgeStyle: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300',
    },
    {
      title: 'Deterministic Logic',
      desc: 'All insights computed using NumPy and SciPy statistical algorithms. Zero external AI API keys required.',
      icon: ShieldCheck,
      badge: 'NumPy / SciPy',
      borderStyle: 'border-t-4 border-t-emerald-500',
      iconBoxStyle: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
      badgeStyle: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300',
    },
    {
      title: 'Instant Outlier Radar',
      desc: 'IQR fences and z-score checks flag severe numerical outliers and high-leverage data points automatically.',
      icon: Zap,
      badge: 'IQR & Fences',
      borderStyle: 'border-t-4 border-t-rose-500',
      iconBoxStyle: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400',
      badgeStyle: 'bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300',
    },
    {
      title: 'Multi-Sheet Inspector',
      desc: 'Inspects multi-tab Excel workbooks and lets you pick any worksheet without prior manual conversion.',
      icon: Layers,
      badge: 'Excel Workbooks',
      borderStyle: 'border-t-4 border-t-cyan-500',
      iconBoxStyle: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400',
      badgeStyle: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/80 dark:text-cyan-300',
    },
    {
      title: 'Adaptive Plotly Studio',
      desc: 'Interactive high-DPI charts tailored to detected types, with custom builder and fullscreen zoom.',
      icon: Sparkles,
      badge: 'Interactive Specs',
      borderStyle: 'border-t-4 border-t-fuchsia-500',
      iconBoxStyle: 'bg-fuchsia-50 dark:bg-fuchsia-950/60 text-fuchsia-600 dark:text-fuchsia-400',
      badgeStyle: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950/80 dark:text-fuchsia-300',
    },
    {
      title: 'One-Click Cleansing',
      desc: 'Purges duplicate rows, trims text whitespace, and imputes missing values with immediate before/after diffs.',
      icon: Wand2,
      badge: '1-Click Engine',
      borderStyle: 'border-t-4 border-t-amber-500',
      iconBoxStyle: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
      badgeStyle: 'bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300',
    },
  ];

  return (
    <div className="py-6 sm:py-12 px-4 space-y-16">
      {/* 1. TOP HERO SECTION (Clean, unobstructed headline & subtitle) */}
      <div className="relative z-20 text-center max-w-3xl mx-auto">
        {/* Animated Gradient Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-indigo-200/80 dark:border-indigo-800/80 shadow-xs mb-5"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-cyan-600 dark:from-indigo-400 dark:via-fuchsia-400 dark:to-cyan-400 bg-clip-text text-transparent">
            Zero-Config &bull; Schema-Agnostic &bull; Deterministic Engine
          </span>
        </motion.div>

        {/* Dynamic Multi-Color Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]"
        >
          Transform Raw Data Into{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent">
            Actionable Intelligence
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed"
        >
          Drag and drop any spreadsheet. SmartData automatically infers schema types, audits data health, runs statistical EDA, and synthesizes executive insights in seconds.
        </motion.p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs sm:text-sm flex items-center gap-3 max-w-xl mx-auto shadow-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </motion.div>
      )}

      {/* 2. CENTERPIECE INTERACTIVE UPLOAD PORTAL FLANKED BY SATELLITE BADGES */}
      <div className="relative max-w-6xl mx-auto px-4">
        {/* Left Flanking Badge (Desktop xl+ only: roomy side margin, zero overlap) */}
        <div className="hidden xl:flex absolute left-2 2xl:left-6 top-12 pointer-events-none select-none z-10">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="vivid-glass-card rounded-2xl p-4 border border-indigo-200/80 dark:border-indigo-800/60 shadow-lg text-left"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-2">
              <BarChart3 className="w-4 h-4" />
              <span>Auto EDA Distribution</span>
            </div>
            <div className="flex items-end gap-1.5 h-8">
              <span className="w-2.5 h-3 bg-indigo-400 rounded-xs"></span>
              <span className="w-2.5 h-5 bg-indigo-500 rounded-xs"></span>
              <span className="w-2.5 h-8 bg-fuchsia-500 rounded-xs"></span>
              <span className="w-2.5 h-4 bg-cyan-400 rounded-xs"></span>
              <span className="w-2.5 h-6 bg-emerald-400 rounded-xs"></span>
            </div>
            <span className="text-[10px] font-semibold text-slate-400 mt-2 block">
              Parametric &amp; Skewness
            </span>
          </motion.div>
        </div>

        {/* Right Flanking Badges (Desktop xl+ only: roomy side margin, zero overlap) */}
        <div className="hidden xl:flex flex-col gap-6 absolute right-4 2xl:right-8 top-6 bottom-6 justify-between pointer-events-none select-none z-10">
          {/* Right Top: Emerald Auto-Clean Ready Pill */}
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="vivid-glass-card rounded-2xl px-4 py-2.5 border border-emerald-300/80 dark:border-emerald-700/60 shadow-lg flex items-center gap-2.5"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <div>
              <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 block">
                Auto-Clean Ready
              </span>
              <span className="text-[10px] text-slate-400 block">
                1-Click Duplicates &amp; Imputation
              </span>
            </div>
          </motion.div>

          {/* Right Bottom: Rose IQR Anomaly Radar Pill */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="vivid-glass-card rounded-2xl px-4 py-2.5 border border-rose-300/80 dark:border-rose-700/60 shadow-lg flex items-center gap-2.5"
          >
            <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-rose-700 dark:text-rose-300 block">
                IQR Anomaly Radar
              </span>
              <span className="text-[10px] text-slate-400 block">
                Automatic Outlier Boundary Checks
              </span>
            </div>
          </motion.div>
        </div>

        {/* Actual Upload Portal Card (Centered, max-w-xl relative z-20) */}
        <div className="max-w-xl mx-auto relative z-20">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative p-[2px] overflow-hidden rounded-3xl cursor-pointer transition-all duration-300 shadow-xl ${
              dragActive ? 'scale-[1.03]' : 'hover:scale-[1.01]'
            }`}
          >
            {/* Oversized Spinning Conic Rainbow Layer Behind Frosted Card */}
            <div className="absolute -inset-[120%] conic-rainbow-spinner opacity-80 hover:opacity-100 transition-opacity"></div>

            {/* Inner Frosted Glass Surface */}
            <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-[22px] p-8 sm:p-12 text-center space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Glowing Upload Icon Orb with Sonar Rings */}
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-indigo-500 via-fuchsia-500 to-cyan-400 opacity-25 blur-md animate-pulse"></div>
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  {isLoading ? (
                    <Loader2 className="w-8 h-8 animate-spin" />
                  ) : (
                    <UploadCloud className="w-8 h-8" />
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  {isLoading ? 'Processing & Inferring Schema...' : 'Drop your dataset here'}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Supports CSV, Excel (.xlsx), and legacy Excel (.xls) up to 100MB
                </p>
              </div>

              {/* Shimmering Gradient Browse Dataset Button */}
              <div className="pt-2">
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:opacity-95 shadow-md shadow-indigo-500/25 transition-all">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Browse Dataset File</span>
                </div>
              </div>

              {/* Format Pills */}
              <div className="flex items-center justify-center gap-2 pt-2">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
                  .CSV
                </span>
                <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                  .XLSX
                </span>
                <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800">
                  .XLS
                </span>
              </div>
            </div>
          </div>

          {/* Compact static capability pills for < xl screens so tablet & mobile also see the capabilities cleanly without overlap */}
          <div className="flex xl:hidden flex-wrap items-center justify-center gap-2 mt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 shadow-2xs">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Auto EDA Distribution</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Auto-Clean Ready</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800 shadow-2xs">
              <Zap className="w-3.5 h-3.5" />
              <span>IQR Anomaly Radar</span>
            </span>
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE 6-STAGE GLOWING ANALYTICAL PIPELINE */}
      <div className="max-w-6xl mx-auto pt-6">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Automated Workflow
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
            End-to-End Analytical Pipeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            From raw spreadsheet to executive insights without writing a single line of code.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {pipelineSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="vivid-glass-card rounded-2xl p-4 text-center relative flex flex-col items-center justify-between group hover:-translate-y-1 transition-all"
              >
                <span className="text-[10px] font-black font-mono text-slate-400 dark:text-slate-500 block mb-2">
                  STAGE {step.num}
                </span>

                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 border ${step.color} shadow-xs`}>
                  <Icon className="w-5 h-5" />
                </div>

                <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                  {step.title}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {step.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 4. VIBRANT COLOR-THEMED BENTO FEATURE GRID */}
      <div className="max-w-6xl mx-auto pt-6">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Core Architecture
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
            Enterprise-Grade Analytical Capabilities
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Engineered for high performance, dynamic schema adaptability, and zero data leakage.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bentoFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -5, scale: 1.01 }}
                className={`vivid-glass-card rounded-2xl p-5 ${feat.borderStyle} flex flex-col justify-between transition-all`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${feat.iconBoxStyle} shadow-xs`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${feat.badgeStyle}`}>
                      {feat.badge}
                    </span>
                  </div>

                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {feat.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 5. MULTI-SHEET EXCEL SELECTOR MODAL */}
      <AnimatePresence>
        {sheetModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="vivid-glass-card bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-indigo-200 dark:border-indigo-900"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 dark:text-white text-base">Select Worksheet</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                    Multiple sheets found in {selectedFile?.name}
                  </p>
                </div>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto my-4 pr-1">
                {availableSheets.map((sheet) => (
                  <button
                    key={sheet}
                    type="button"
                    onClick={() => setChosenSheet(sheet)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-semibold transition-all text-left cursor-pointer ${
                      chosenSheet === sheet
                        ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-300 bg-white/70 dark:bg-slate-800/70'
                    }`}
                  >
                    <span className="truncate">{sheet}</span>
                    {chosenSheet === sheet && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                  </button>
                ))}
              </div>

              <div className="flex justify-end gap-2.5 mt-6 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setSheetModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => executeUpload(selectedFile, chosenSheet)}
                  disabled={isLoading}
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 hover:opacity-95 rounded-xl shadow-md shadow-indigo-500/25 flex items-center gap-2 cursor-pointer"
                >
                  {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Load Worksheet</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

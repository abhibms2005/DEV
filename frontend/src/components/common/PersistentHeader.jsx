import React from 'react';
import { Database, UploadCloud, Sun, Moon } from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';

export default function PersistentHeader({
  session,
  isDark,
  onToggleTheme,
  onUploadNew,
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      {/* 3px Multi-Stop Rainbow Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] scroll-progress-rainbow origin-left z-50 shadow-xs"
        style={{ scaleX }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand & Active Dataset Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
            <Database className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-3">
            <span className="font-black text-sm tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 dark:from-white dark:via-indigo-200 dark:to-white bg-clip-text text-transparent">
              SmartData
            </span>

            {session && (
              <>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">&bull;</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200 max-w-[150px] md:max-w-[240px] truncate" title={session.filename}>
                    {session.filename}
                  </span>
                  <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
                    {session.total_rows.toLocaleString()} &times; {session.total_columns}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Header Right Controls */}
        <div className="flex items-center gap-2">
          {session && (
            <button
              onClick={onUploadNew}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-indigo-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200/70 dark:border-slate-700 transition-all cursor-pointer shadow-2xs"
            >
              <UploadCloud className="w-3.5 h-3.5 text-indigo-500" />
              <span>Upload New File</span>
            </button>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all cursor-pointer"
            title={isDark ? "Switch to Light Aurora Mode" : "Switch to Midnight Dark Mode"}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

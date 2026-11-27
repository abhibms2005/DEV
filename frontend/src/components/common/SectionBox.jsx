import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

const COLOR_MAP = {
  indigo: 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800',
  violet: 'bg-violet-50 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 border-violet-200/80 dark:border-violet-800',
  cyan: 'bg-cyan-50 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 border-cyan-200/80 dark:border-cyan-800',
  emerald: 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800',
  fuchsia: 'bg-fuchsia-50 dark:bg-fuchsia-950/70 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-200/80 dark:border-fuchsia-800',
  amber: 'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800',
};

export default function SectionBox({
  id,
  number = '01',
  color = 'indigo',
  title = '',
  subtitle = '',
  statusBadge = null,
  defaultOpen = true,
  children,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const pillStyle = COLOR_MAP[color] || COLOR_MAP.indigo;

  const handleToggle = () => {
    setIsOpen(prev => !prev);
  };

  return (
    <section
      id={id}
      className="scroll-mt-36 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-xl shadow-slate-900/[0.04] dark:shadow-black/30 p-6 md:p-8 transition-all"
    >
      {/* Dedicated Section Header Strip */}
      <div className={`flex items-center justify-between transition-all ${
        isOpen ? 'pb-5 mb-6 border-b border-slate-200/70 dark:border-slate-800' : ''
      }`}>
        {/* Left: Numbered Color Pill + Title + Subtitle */}
        <div className="flex items-center gap-3.5 min-w-0">
          <span className={`w-9 h-9 rounded-xl flex items-center justify-center font-black font-mono text-xs border shadow-xs shrink-0 ${pillStyle}`}>
            {number}
          </span>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right: Quick Status Badge + Animated Collapse Button */}
        <div className="flex items-center gap-2.5 shrink-0 ml-3">
          {statusBadge && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
              {statusBadge}
            </span>
          )}

          <button
            onClick={handleToggle}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
            title={isOpen ? 'Collapse Section' : 'Expand Section'}
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Section Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="section-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.04, 0.62, 0.23, 0.98] }}
            onAnimationComplete={() => {
              // Trigger window resize so embedded Plotly charts adapt to container dimensions
              window.dispatchEvent(new Event('resize'));
            }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

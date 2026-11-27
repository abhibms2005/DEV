import React from 'react';
import { motion } from 'framer-motion';
import AnimatedCounter from './AnimatedCounter';

export default function HealthRing({ score = 0, rating = 'N/A', size = 64, strokeWidth = 5 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let strokeColor = '#10B981'; // Emerald
  let textColor = 'text-emerald-600 dark:text-emerald-400';

  if (score < 50) {
    strokeColor = '#EF4444'; // Rose
    textColor = 'text-rose-600 dark:text-rose-400';
  } else if (score < 80) {
    strokeColor = '#F59E0B'; // Amber
    textColor = 'text-amber-600 dark:text-amber-400';
  }

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-100 dark:text-slate-800"
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-base font-extrabold leading-none ${textColor}`}>
          <AnimatedCounter value={score} />
        </span>
        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
          Score
        </span>
      </div>
    </div>
  );
}

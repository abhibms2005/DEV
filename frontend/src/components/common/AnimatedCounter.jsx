import React, { useEffect, useState } from 'react';

/**
 * Animated number counter that counts up smoothly on initial load
 * and dynamically animates to the new value when props update.
 */
export default function AnimatedCounter({ value, duration = 1.0, formatter = (v) => v.toLocaleString() }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = typeof value === 'number' ? value : parseFloat(value) || 0;
    const start = displayValue;
    const startTime = performance.now();
    const durationMs = duration * 1000;

    let frameId;

    const updateCounter = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (target - start) * easeProgress);

      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(updateCounter);
      }
    };

    frameId = requestAnimationFrame(updateCounter);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return <span className="tabular-nums font-mono">{formatter(displayValue)}</span>;
}

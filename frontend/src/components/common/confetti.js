import confetti from 'canvas-confetti';

/**
 * Fires a celebratory multi-colored confetti burst
 * when One-Click Auto-Clean improves data quality.
 */
export function fireCelebrationConfetti() {
  const count = 180;
  const defaults = {
    origin: { y: 0.7 },
    colors: ['#6366F1', '#06B6D4', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6'],
  };

  function fire(particleRatio, opts) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, { spread: 26, startVelocity: 55 });
  fire(0.2, { spread: 60 });
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
  fire(0.1, { spread: 120, startVelocity: 45 });
}

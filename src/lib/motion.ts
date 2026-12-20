/** True when the visitor asked the system for less motion. Every animation checks this first. */
export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Easing curves for the Web Animations API (cubic-bezier equivalents of the usual ease-out family). */
export const EASE = {
  out2: "cubic-bezier(0.5, 1, 0.89, 1)",
  out3: "cubic-bezier(0.215, 0.61, 0.355, 1)",
  out4: "cubic-bezier(0.165, 0.84, 0.44, 1)",
  back: "cubic-bezier(0.34, 1.56, 0.64, 1)",
} as const;

/**
 * Drives `onUpdate` with a 0..1 progress value over `duration` ms, after `delay` ms, on animation frames.
 * Returns a function that stops it. `ease` maps linear progress to eased progress (default: linear).
 */
export function tween(opts: {
  duration: number;
  delay?: number;
  ease?: (t: number) => number;
  onUpdate: (progress: number) => void;
  onDone?: () => void;
}): () => void {
  const { duration, delay = 0, ease = (t) => t, onUpdate, onDone } = opts;
  let frame = 0;
  let start: number | null = null;
  const step = (now: number) => {
    start ??= now;
    const t = Math.min(Math.max((now - start - delay) / duration, 0), 1);
    onUpdate(ease(t));
    if (t < 1) frame = requestAnimationFrame(step);
    else onDone?.();
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/** Ease-out quadratic, for the count-up. */
export const easeOutQuad = (t: number): number => 1 - (1 - t) * (1 - t);

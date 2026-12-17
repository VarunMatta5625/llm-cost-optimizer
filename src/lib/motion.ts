/** True when the visitor asked the system for less motion. Every animation checks this first. */
export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** GSAP is loaded on demand, so pages that never animate do not download it. */
export const loadGsap = () => import("gsap").then((m) => m.gsap);

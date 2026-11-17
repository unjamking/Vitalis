import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | undefined;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Wheel scrolling glides with a little inertia instead of jumping a notch at a time; touch stays native. Returns the stop function. */
export const startSmoothScroll = () => {
  if (reduced()) return () => {};
  lenis = new Lenis({ autoRaf: true, anchors: true });
  return () => { lenis?.destroy(); lenis = undefined; };
};

/** Scroll the page to a position, gliding unless the visitor asked for reduced motion. */
export const scrollToY = (y: number) => (lenis ? lenis.scrollTo(y) : window.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' }));

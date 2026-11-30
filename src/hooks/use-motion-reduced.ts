import { useEffect, useState } from "react";
import { isMotionReduced } from "@/lib/motion";

/**
 * Reactive reduced-motion state: follows the OS `prefers-reduced-motion`
 * media query and the in-app toggle (which flips `data-reduce-motion` on
 * <html>). Use this when an animation is driven by JS timers, not just CSS.
 */
export const useMotionReduced = (): boolean => {
  const [reduced, setReduced] = useState(() => isMotionReduced());

  useEffect(() => {
    const read = () => setReduced(isMotionReduced());
    let mql: MediaQueryList | null = null;
    try {
      mql = window.matchMedia("(prefers-reduced-motion: reduce)");
      mql.addEventListener("change", read);
    } catch {
      mql = null;
    }
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-reduce-motion"],
    });
    return () => {
      if (mql) mql.removeEventListener("change", read);
      observer.disconnect();
    };
  }, []);

  return reduced;
};

import { useEffect, useState } from "react";

const TRIGGER_OFFSET = 120; // px below viewport top — just under the sticky header

/**
 * Tracks which of the given section ids the user has scrolled to, for
 * highlighting the matching nav link. "Active" is whichever section's top
 * has most recently crossed a fixed trigger line near the top of the
 * viewport — the standard scrollspy definition, computed directly from
 * each section's position rather than intersection ratios, so a short
 * section sandwiched between tall ones is still detected correctly.
 */
export function useActiveSection(ids: string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    let ticking = false;

    function recompute() {
      ticking = false;
      let current: string | null = null;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= TRIGGER_OFFSET) {
          current = el.id;
        }
      }
      setActiveId(current);
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(recompute);
    }

    recompute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return activeId;
}

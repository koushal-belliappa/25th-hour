import { useEffect } from 'react';

const SECTION_SELECTOR = '.hero-office-section, .workshop-chapter-section, .goodbye-footer';

function resetSectionProps(el: HTMLElement) {
  el.style.removeProperty('--sec-rx');
  el.style.removeProperty('--sec-tz');
  el.style.removeProperty('--sec-ty');
  el.style.removeProperty('--sec-scale');
}

/**
 * Coordinates scroll-driven 3D perspective depth transitions across all chapters
 * and responsive 3D pointer tilt on `.interactive-3d-surface` cards without React re-renders.
 */
export function usePageScroll3D(active: boolean, reducedMotion: boolean): void {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(SECTION_SELECTOR));

    if (!active || reducedMotion || typeof window === 'undefined') {
      sections.forEach(resetSectionProps);
      return;
    }

    let rafId = 0;

    const updateSections = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      const nodes = document.querySelectorAll<HTMLElement>(SECTION_SELECTOR);

      nodes.forEach((sec, index) => {
        const rect = sec.getBoundingClientRect();
        if (rect.height === 0) {
          resetSectionProps(sec);
          return;
        }
        // Keep the initial hero anchored crisp on initial top scroll
        if (index === 0 && window.scrollY < 40) {
          sec.style.setProperty('--sec-rx', '0deg');
          sec.style.setProperty('--sec-tz', '0px');
          sec.style.setProperty('--sec-ty', '0px');
          sec.style.setProperty('--sec-scale', '1');
          return;
        }

        const center = rect.top + rect.height * 0.5;
        const norm = Math.max(-1, Math.min(1, (center - vh * 0.5) / (vh * 0.72)));
        const focus = 1 - Math.min(1, Math.abs(norm));

        const rotX = -norm * 5.2;
        const tz = (focus - 1) * 48;
        const ty = norm * 16;
        const scale = 0.962 + focus * 0.038;

        sec.style.setProperty('--sec-rx', `${rotX.toFixed(2)}deg`);
        sec.style.setProperty('--sec-tz', `${tz.toFixed(1)}px`);
        sec.style.setProperty('--sec-ty', `${ty.toFixed(1)}px`);
        sec.style.setProperty('--sec-scale', scale.toFixed(4));
      });
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateSections);
      }
    };

    updateSections();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    // Delegated pointer tilt for interactive 3D cards & artifacts across all chapters
    let lastSurface: HTMLElement | null = null;

    const resetSurface = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('--tilt-rx');
      el.style.removeProperty('--tilt-ry');
      el.style.removeProperty('--tilt-gx');
      el.style.removeProperty('--tilt-gy');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const target = e.target as HTMLElement | null;
      const surface = target?.closest<HTMLElement>('.interactive-3d-surface') ?? null;

      if (lastSurface && lastSurface !== surface) {
        resetSurface(lastSurface);
      }
      lastSurface = surface;
      if (!surface) return;

      const rect = surface.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));

      surface.style.setProperty('--tilt-rx', `${(-ny * 5.5).toFixed(2)}deg`);
      surface.style.setProperty('--tilt-ry', `${(nx * 6.5).toFixed(2)}deg`);
      surface.style.setProperty('--tilt-gx', `${(50 + nx * 35).toFixed(1)}%`);
      surface.style.setProperty('--tilt-gy', `${(50 + ny * 35).toFixed(1)}%`);
    };

    const onPointerLeaveWindow = () => {
      resetSurface(lastSurface);
      lastSurface = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeaveWindow);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeaveWindow);
      resetSurface(lastSurface);
      document.querySelectorAll<HTMLElement>(SECTION_SELECTOR).forEach(resetSectionProps);
    };
  }, [active, reducedMotion]);
}

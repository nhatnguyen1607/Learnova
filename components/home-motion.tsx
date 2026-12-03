'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function HomeMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === 'undefined') return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!motion.matches) entry.target.setAttribute('data-home-entered', '');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    root.current.querySelectorAll('[data-home-reveal]').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return <div className="home-motion" ref={root}>{children}</div>;
}
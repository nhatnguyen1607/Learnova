'use client';

import { useEffect, useRef, useState } from 'react';

export function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const [displayed, setDisplayed] = useState<number | null>(null);

  useEffect(() => {
    const target = element.current;
    if (!target) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let observer: IntersectionObserver | undefined;

    function start() {
      if (motion.matches || value <= 0) {
        setDisplayed(value);
        return;
      }
      const startTime = performance.now();
      setDisplayed(0);
      function tick(now: number) {
        const progress = Math.min(1, Math.max(0, (now - startTime) / 620));
        setDisplayed(Math.round(value * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      if (!motion.matches) return;
      observer?.disconnect();
      cancelAnimationFrame(frame);
      setDisplayed(value);
    }

    if (motion.matches || typeof IntersectionObserver === 'undefined') start();
    else {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer?.disconnect();
          start();
        }
      });
      observer.observe(target);
    }
    motion.addEventListener('change', stop);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', stop);
    };
  }, [value]);

  return <span className="animated-number" ref={element}>
    <span className="sr-only">{value}{suffix}</span>
    <span aria-hidden="true" className="animated-number-width">{value}{suffix}</span>
    <span aria-hidden="true">{displayed ?? value}{suffix}</span>
  </span>;
}
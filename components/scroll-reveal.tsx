'use client';

import { useEffect, useRef } from 'react';

export function ScrollReveal({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const track = element.querySelector<HTMLElement>('.scroll-meter span');
    const sectionLinks = [...element.querySelectorAll<HTMLAnchorElement>('.desktop-landing-nav a')];
    const sections = sectionLinks.map(link => element.querySelector(link.hash));
    let frame = 0;
    function measure() {
      frame = 0;
      const length = document.documentElement.scrollHeight - window.innerHeight;
      if (track) track.style.transform = `scaleX(${length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0})`;
      element?.classList.toggle('has-scrolled', window.scrollY > 6);
      let current = -1;
      sections.forEach((section, index) => { if (section && section.getBoundingClientRect().top <= 135) current = index; });
      sectionLinks.forEach((link, index) => {
        if (index === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    function queue() { if (!frame) frame = requestAnimationFrame(measure); }
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!motion.matches) entry.target.setAttribute('data-entered', '');
        observer?.unobserve(entry.target);
      }
    }, { threshold: .14 }) : null;
    element.querySelectorAll('[data-reveal]').forEach((node) => {
      if (node.getBoundingClientRect().top >= window.innerHeight) observer?.observe(node);
    });
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(queue) : null;
    if (resize) resize.observe(element);
    measure();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { observer?.disconnect(); resize?.disconnect(); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={root} className="landing">{children}</div>;
}

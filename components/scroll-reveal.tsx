'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function ScrollReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const track = element.querySelector<HTMLElement>('.scroll-meter span');
    const header = element.querySelector('header');
    const menu = element.querySelector<HTMLDetailsElement>('.mobile-landing-nav');
    const links = [...element.querySelectorAll<HTMLAnchorElement>('.desktop-landing-nav a[href^="#"]')];
    const sections = links.map(link => element.querySelector<HTMLElement>(link.hash));
    const parallax = [...element.querySelectorAll<HTMLElement>('[data-landing-parallax]')];
    const revealTargets = [...element.querySelectorAll('[data-reveal], [data-reveal-item]')];
    let frame = 0;
    let active = -1;

    function measure() {
      frame = 0;
      const scroll = window.scrollY;
      const viewport = window.innerHeight;
      const length = document.documentElement.scrollHeight - viewport;
      if (track) track.style.transform = 'scaleX(' + (length > 0 ? Math.min(1, Math.max(0, scroll / length)) : 0) + ')';
      element?.classList.toggle('has-scrolled', scroll > 6);
      const anchorOffset = (header?.offsetHeight ?? 65) + 28;
      let current = -1;
      sections.forEach((section, index) => {
        if (!section) return;
        let layoutTop = 0;
        for (let node: HTMLElement | null = section; node; node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null) {
          layoutTop += node.offsetTop;
        }
        if (layoutTop - scroll <= anchorOffset) current = index;
      });
      if (current !== active) {
        active = current;
        links.forEach((link, index) => {
          if (index === active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
      if (!motion.matches) {
        for (const layer of parallax) {
          const host = layer.parentElement;
          if (!host) continue;
          const { top, bottom } = host.getBoundingClientRect();
          if (bottom >= -80 && top <= viewport + 80) {
            const distance = Math.min(72, Math.max(-32, -top * .074));
            layer.style.setProperty('--scroll-y', Math.round(distance) + 'px');
          }
        }
      }
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }

    function reveal(target: Element, animate: boolean) {
      target.removeAttribute('data-reveal-pending');
      if (animate) target.setAttribute('data-entered', '');
      observer?.unobserve(target);
    }

    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) reveal(entry.target, !motion.matches);
      }
    }, { rootMargin: '0px 0px -24px', threshold: 0 }) : undefined;

    if (observer && !motion.matches) {
      const belowViewport = revealTargets.filter(target => target.getBoundingClientRect().top >= window.innerHeight);
      for (const target of belowViewport) {
        target.setAttribute('data-reveal-pending', '');
        observer.observe(target);
      }
    }

    function revealFocused(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      let pending = event.target.closest('[data-reveal-pending]');
      while (pending) {
        reveal(pending, false);
        pending = pending.parentElement?.closest('[data-reveal-pending]') ?? null;
      }
    }

    function onMotionChange() {
      if (motion.matches) {
        for (const target of revealTargets) reveal(target, false);
        for (const layer of parallax) layer.style.removeProperty('--scroll-y');
      }
      queue();
    }

    function closeAfterClick(event: MouseEvent) {
      if (menu && event.target instanceof Element && event.target.closest('a')) menu.open = false;
    }

    function closeWithEscape(event: KeyboardEvent) {
      if (menu?.open && event.key === 'Escape') {
        menu.open = false;
        menu.querySelector('summary')?.focus();
      }
    }

    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(queue) : undefined;
    resize?.observe(element);
    measure();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    motion.addEventListener('change', onMotionChange);
    element.addEventListener('focusin', revealFocused);
    menu?.addEventListener('click', closeAfterClick);
    menu?.addEventListener('keydown', closeWithEscape);
    return () => {
      observer?.disconnect();
      resize?.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      motion.removeEventListener('change', onMotionChange);
      element.removeEventListener('focusin', revealFocused);
      menu?.removeEventListener('click', closeAfterClick);
      menu?.removeEventListener('keydown', closeWithEscape);
      window.cancelAnimationFrame(frame);
      for (const target of revealTargets) target.removeAttribute('data-reveal-pending');
    };
  }, []);

  return <div ref={root} className="landing">{children}</div>;
}

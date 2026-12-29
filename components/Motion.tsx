import { useEffect, useLayoutEffect, useRef } from 'react';
import { useRouter } from 'next/router';

const FULL = '(prefers-reduced-motion: no-preference)';
const TILTS = '.works .cover, .project-shot';
const MAGNETS = '.os-button, .portfolio-chat-widget > button, .colophon nav a';
// Runs before the new page is painted; there is nothing to animate on the server.
const useBeforePaint =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Adds data-seen to [data-motion] elements as they scroll into view, including
// ones that appear later (fetched stats, filtered projects, new pages).
function revealOnScroll() {
  if (!('IntersectionObserver' in window) || !matchMedia(FULL).matches) return;
  const watched = new WeakSet<Element>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.setAttribute('data-seen', '');
      observer.unobserve(entry.target);
    }
  });
  const scan = () =>
    document.querySelectorAll('[data-motion]').forEach(element => {
      if (watched.has(element)) return;
      watched.add(element);
      observer.observe(element);
    });
  scan();
  const additions = new MutationObserver(scan);
  additions.observe(document.body, { childList: true, subtree: true });
  return () => {
    observer.disconnect();
    additions.disconnect();
  };
}

// Card tilt and magnetic buttons.
function followPointer() {
  const full = matchMedia(FULL);
  let tilted: HTMLElement | null = null;
  let pulled: HTMLElement | null = null;

  const release = () => {
    tilted?.style.removeProperty('transform');
    pulled?.style.removeProperty('translate');
    tilted = pulled = null;
  };

  const move = (event: PointerEvent) => {
    if (!full.matches || event.pointerType !== 'mouse') return;
    const { clientX: x, clientY: y } = event;
    const target = event.target instanceof Element ? event.target : null;

    const card = target?.closest<HTMLElement>(TILTS) ?? null;
    if (tilted && tilted !== card) tilted.style.removeProperty('transform');
    tilted = card;
    if (card) {
      const box = card.getBoundingClientRect();
      const dx = (x - box.left) / box.width;
      const dy = (y - box.top) / box.height;
      card.style.transform = `perspective(800px) rotateX(${(0.5 - dy) * 11}deg) rotateY(${(dx - 0.5) * 13}deg) scale(1.03)`;
      card.style.setProperty('--mx', dx * 100 + '%');
      card.style.setProperty('--my', dy * 100 + '%');
    }

    const magnet = target?.closest<HTMLElement>(MAGNETS) ?? null;
    if (pulled && pulled !== magnet) pulled.style.removeProperty('translate');
    pulled = magnet;
    if (magnet) {
      const box = magnet.getBoundingClientRect();
      magnet.style.setProperty(
        'translate',
        `${(x - box.left - box.width / 2) * 0.22}px ${(y - box.top - box.height / 2) * 0.3}px`
      );
    }
  };

  window.addEventListener('blur', release);
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', release);
  return () => {
    release();
    window.removeEventListener('blur', release);
    document.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', release);
  };
}

export default function Motion() {
  const { pathname } = useRouter();
  const shown = useRef(pathname);

  useEffect(revealOnScroll, []);
  useEffect(followPointer, []);

  // A short fade and lift when you move to another page, never on first load.
  useBeforePaint(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    if (!matchMedia(FULL).matches) return;
    document.getElementById('main')?.animate?.(
      [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 320, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
    );
  }, [pathname]);

  return null;
}

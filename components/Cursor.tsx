import { useEffect, useRef } from 'react';

export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ring.current;
    if (!node) return;
    const enabled = matchMedia(
      '(hover:hover) and (pointer:fine) and (min-width:1024px) and (prefers-reduced-motion:no-preference)'
    );
    let frame = 0;
    function hide() {
      cancelAnimationFrame(frame);
      node!.hidden = true;
    }
    function move(event: PointerEvent) {
      if (!enabled.matches || event.pointerType !== 'mouse') return;
      const { clientX, clientY, target } = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const element =
          target instanceof Element
            ? target.closest('a,button,[data-cursor]')
            : null;
        const box = element?.getBoundingClientRect();
        const snap = box && box.width < 235 && box.height < 66 ? box : null;
        const x = snap ? snap.left - 4 : clientX - 14;
        const y = snap ? snap.top - 4 : clientY - 14;
        node!.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
        node!.style.width = (snap ? snap.width + 8 : 28) + 'px';
        node!.style.height = (snap ? snap.height + 8 : 28) + 'px';
        node!.classList.toggle('pointing', !!snap);
        node!.hidden = false;
      });
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', hide);
    window.addEventListener('blur', hide);
    enabled.addEventListener('change', hide);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('scroll', hide);
      window.removeEventListener('blur', hide);
      enabled.removeEventListener('change', hide);
    };
  }, []);
  return <div className="pointer-ring" ref={ring} hidden aria-hidden="true" />;
}

import { useEffect, useRef, useState } from 'react';

// Counts from zero the first time the number scrolls into view.
export default function CountUp({ value }: { value: number }) {
  const element = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    setShown(value);
    if (
      !element.current ||
      !('IntersectionObserver' in window) ||
      !matchMedia('(prefers-reduced-motion: no-preference)').matches
    )
      return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const began = performance.now();
      const tick = (now: number) => {
        const done = Math.min(Math.max((now - began) / 1400, 0), 1);
        setShown(Math.round(value * (1 - Math.pow(1 - done, 3))));
        if (done < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return <span ref={element}>{shown.toLocaleString()}</span>;
}

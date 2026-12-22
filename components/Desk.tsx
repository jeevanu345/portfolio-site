import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { createLake, drawSky } from '../lib/pixel-sky';

export const desktopURL = 'https://portfolio-site-arch-linux-style.vercel.app/';

export function LocalTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="city">
      <MapPin size={17} aria-hidden />{' '}
      <a href="https://www.google.com/maps/place/Bengaluru,+Karnataka">
        Bengaluru, India
      </a>{' '}
      <span aria-hidden>/</span> <time>{time} IST</time>
    </div>
  );
}

function Sunset() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext('2d');
    if (!element || !ctx) return;

    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let visible = false;
    let frame = 0;
    let last = 0;
    let seconds = 0;
    let lake: ReturnType<typeof createLake> = null;
    const image = new Image();
    image.onload = () => {
      lake = createLake(image);
      if (motion.matches) lake?.(ctx, seconds);
    };
    image.src = '/images/dusk.png';

    const tick = (time: number) => {
      if (time - last >= 1000 / 30 - 1) {
        // Discard long gaps when a background tab resumes.
        seconds += Math.min(time - last, 100) / 1000;
        last = time;
        drawSky(ctx, seconds);
        lake?.(ctx, seconds);
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && motion.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!motion.matches) {
        ctx.clearRect(0, 0, element.width, element.height);
        seconds = 0;
        drawSky(ctx, seconds);
      }
    };
    drawSky(ctx, seconds);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    motion.addEventListener('change', sync);
    return () => {
      image.onload = null;
      observer.disconnect();
      motion.removeEventListener('change', sync);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={canvas} width={448} height={360} />;
}

export default function Desk() {
  return (
    <a
      className="desk"
      href={desktopURL}
      onPointerMove={event => {
        if (
          event.pointerType !== 'mouse' ||
          !matchMedia(
            '(hover: hover) and (prefers-reduced-motion: no-preference)'
          ).matches
        )
          return;
        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const illustration = target.firstElementChild as HTMLElement;
        illustration.style.transform =
          'perspective(900px) rotateX(' +
          -y * 10 +
          'deg) rotateY(' +
          x * 14 +
          'deg) translateY(-4px) scale(1.035)';
      }}
      onPointerLeave={event => {
        (
          event.currentTarget.firstElementChild as HTMLElement
        ).style.removeProperty('transform');
      }}
      aria-label="Open my interactive Arch Linux desktop"
    >
      <span className="computer" aria-hidden="true">
        <span className="sleeping-cat">
          <span className="cat-back" />
          <span className="cat-rest" />
          <span className="cat-tail">
            <span className="cat-curl">
              <span className="cat-tip" />
            </span>
          </span>
        </span>
        <span className="crt">
          <Sunset />
          <i />
        </span>
        <span className="steam" />
        <span className="steam" />
        <span className="dream">z</span>
        <span className="dream">Z</span>
        <i className="spark" />
        <i className="spark" />
        <i className="spark" />
        <span className="power" />
      </span>
    </a>
  );
}

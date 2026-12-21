import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';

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
        <span className="crt">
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

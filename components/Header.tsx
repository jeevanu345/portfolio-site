import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';

import { Menu, Trees, Terminal, X } from 'lucide-react';
import { desktopURL } from './Desk';
import FloatingThemeSelector from './FloatingThemeSelector';
import QuickJump from './QuickJump';

const links = [
  ['Projects', '/projects'],
  ['About', '/#about'],
  ['Resume', '/resume'],
  ['Contact', '/#contact'],
];

export default function Header({ currentLink = '', loading = false }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, [open]);

  return (
    <header
      ref={header}
      className="mast"
      aria-busy={loading}
      onKeyDown={e => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="site-width mast-inner">
        <Link href="/">
          <a
            className="identity"
            onClick={() => setOpen(false)}
            aria-label="Jeevan U home"
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 14 14"
              fill="currentColor"
              fillRule="evenodd"
              aria-hidden="true"
            >
              <path d="M4 0H10V1H12V2H13V4H14V9H13V10H9V9H8V10H5V9H4V5H5V4H10V8H12V4H11V3H10V2H4V3H3V4H2V10H3V11H4V12H11V14H4V13H2V12H1V10H0V4H1V2H2V1H4ZM6 6H8V8H6Z" />
            </svg>
            <b>jeevan.u</b>
          </a>
        </Link>
        <div
          className="mast-tools"
          onClick={e => {
            if (!toggle.current?.contains(e.target as Node)) setOpen(false);
          }}
        >
          <QuickJump />
          <FloatingThemeSelector />
          <Link href="/sequoia">
            <a className="ask-link" onClick={() => setOpen(false)}>
              <Trees size={17} aria-hidden />
              Sequoia AI
            </a>
          </Link>
          <a className="os-button" href={desktopURL}>
            <Terminal size={17} aria-hidden />
            Arch Linux
          </a>
          <button
            ref={toggle}
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="navigation"
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          id="navigation"
          className={open ? 'expanded' : ''}
          aria-label="Main"
        >
          {links.map(([title, url]) => (
            <Link key={url} href={url}>
              <a
                aria-current={url === '/' + currentLink ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {title}
              </a>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

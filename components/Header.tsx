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
              width="37"
              height="32"
              viewBox="0 0 37 32"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M5 1h4v4H5zm23 0h4v4h-4zM9 5h4v4H9zm15 0h4v4h-4zM5 12h4V9h19v3h4v4h4v11h-4v-7h-4v7H9v-7H5v7H1V16h4zM9 27v4H4v-4zm19 0h5v4h-5z" />
              <path d="M12 15h4v5h-4zm10 0h4v5h-4z" fill="var(--background)" />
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

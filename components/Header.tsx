import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTheme } from 'next-themes';
import { Menu, Moon, Sun, Terminal } from 'lucide-react';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';

export const linuxUrl = 'https://portfolio-site-arch-linux-style.vercel.app/';

const navigation = [
  { label: 'Work', href: '/projects' },
  { label: 'About', href: '/#about' },
  { label: 'Résumé', href: '/resume' },
  { label: 'Contact', href: '/#contact' },
];

export default function Header({ loading = false }) {
  const { pathname, asPath } = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [asPath]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => {
      if (wide.matches) setOpen(false);
    };
    wide.addEventListener('change', closeOnDesktop);
    return () => wide.removeEventListener('change', closeOnDesktop);
  }, []);

  function links(mobile: boolean) {
    return navigation.map(({ label, href }) => {
      const current =
        asPath.split('?')[0] === href ||
        (href === '/projects' && pathname.startsWith('/projects/'));
      const anchor = <a aria-current={current ? 'page' : undefined}>{label}</a>;
      return (
        <Link href={href} key={href} passHref>
          {mobile ? <SheetClose asChild>{anchor}</SheetClose> : anchor}
        </Link>
      );
    });
  }

  return (
    <header className="portfolio-header">
      <div className="portfolio-container portfolio-header-inner">
        <Link href="/">
          <a className="portfolio-wordmark">
            Jeevan U<span>.</span>
          </a>
        </Link>
        <nav aria-label="Primary" className="portfolio-nav">
          {links(false)}
        </nav>
        <div className="portfolio-header-actions">
          <a
            className="portfolio-linux-link"
            href={linuxUrl}
            data-portfolio-event="Linux entry"
            aria-label="Open Linux desktop"
          >
            <Terminal size={16} aria-hidden="true" />
            <span>
              Linux<span className="hidden lg:inline"> desktop</span>
            </span>
          </a>
          <button
            className="portfolio-icon-button"
            type="button"
            aria-label="Toggle color mode"
            onClick={() =>
              setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
            }
          >
            <Sun className="hidden dark:block" size={17} aria-hidden="true" />
            <Moon className="dark:hidden" size={17} aria-hidden="true" />
          </button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="portfolio-icon-button portfolio-menu-button"
                aria-label="Open navigation"
              >
                <Menu size={21} aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent
              className="portfolio-mobile-sheet"
              aria-describedby={undefined}
            >
              <SheetTitle>Navigation</SheetTitle>
              <nav className="portfolio-mobile-nav" aria-label="Mobile primary">
                {links(true)}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      {loading && (
        <div className="portfolio-route-progress" role="status">
          <span className="sr-only">Loading page</span>
        </div>
      )}
    </header>
  );
}

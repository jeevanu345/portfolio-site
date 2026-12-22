import Link from 'next/link';
import { ArrowUp, Code2 } from 'lucide-react';
import { desktopURL } from './Desk';

export default function Footer() {
  return (
    <footer className="site-width colophon">
      <nav aria-label="Footer">
        <a href={desktopURL + '?app=vscode&repo=regular'}>
          <Code2 size={18} aria-hidden /> Source in VS Code
        </a>
        <Link href="/sequoia">
          <a>Ask Sequoia</a>
        </Link>
        <a href="#top">
          Back to top <ArrowUp size={16} aria-hidden />
        </a>
      </nav>
      <p>
        Made with{' '}
        <span role="img" aria-label="love">
          ❤️
        </span>{' '}
        by <a href="https://github.com/jeevanu345">Jeevan U</a>
      </p>
    </footer>
  );
}

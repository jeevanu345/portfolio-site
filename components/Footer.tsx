import Link from 'next/link';
import { ArrowUp, Code2 } from 'lucide-react';
import { desktopURL } from './Desk';

export default function Footer() {
  return (
    <footer className="site-width colophon">
      <a href="https://github.com/jeevanu345">© Jeevan U</a>
      <a href={desktopURL + '?app=vscode&repo=regular'}>
        <Code2 size={18} /> Source in VS Code
      </a>
      <Link href="/sequoia">
        <a>Ask Sequoia</a>
      </Link>
      <a href="#top">
        Back to top <ArrowUp size={16} />
      </a>
    </footer>
  );
}

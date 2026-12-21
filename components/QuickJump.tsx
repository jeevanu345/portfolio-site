import { useEffect, useRef, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { desktopURL } from './Desk';
import projects from '../data/projects.json';

const links = [
  ['Home', '/'],
  ['Selected work', '/#work'],
  ['RaftKV walkthrough', '/#raft'],
  ['More projects', '/#archive'],
  ['About & toolkit', '/#about'],
  ['Education', '/#education'],
  ['Coding practice', '/#practice'],
  ['Resume', '/resume'],
  ['Contact', '/#contact'],
  ['Ask Sequoia AI', '/sequoia'],
  ['Arch Linux', desktopURL],
  ['VS Code', desktopURL + '?app=vscode&repo=regular'],
  ...projects.map(p => [
    p.title,
    p.slug ? '/projects/' + p.slug : p.github_url,
  ]),
];

export default function QuickJump() {
  const ref = useRef<
    HTMLDialogElement & { open: boolean; showModal(): void; close(): void }
  >(null);
  const [query, setQuery] = useState('');
  const items = links.filter(([name]) =>
    name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const [index, setIndex] = useState(0);
  function show() {
    setQuery('');
    setIndex(0);
    if (!ref.current?.open) ref.current?.showModal();
    ref.current?.querySelector('section')?.scrollTo(0, 0);
    ref.current?.querySelector('input')?.focus();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (ref.current?.open) ref.current.close();
        else show();
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  return (
    <>
      <button
        className="jump-button"
        onClick={show}
        title="Jump to… (⌘/Ctrl K)"
        aria-label="Search this portfolio"
      >
        <Search size={19} />
      </button>
      <dialog
        ref={ref}
        className="jump"
        aria-label="Jump to"
        onClick={e => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div>
          <Search size={20} />
          <input
            aria-label="Search sections and projects"
            value={query}
            placeholder="Find a section or project"
            onChange={e => {
              setIndex(0);
              setQuery(e.target.value);
            }}
            onKeyDown={e => {
              if (!items.length) return;
              const options = ref.current!.querySelectorAll('a');
              if (e.key === 'Enter') options[index].click();
              if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
                const n =
                  (index + (e.key === 'ArrowUp' ? -1 : 1) + items.length) %
                  items.length;
                setIndex(n);
                options[n].scrollIntoView({ block: 'nearest' });
              }
            }}
          />
          <button
            onClick={() => ref.current?.close()}
            aria-label="Close search"
          >
            <X size={20} />
          </button>
        </div>
        <section>
          {items.map(([name, url], i) => (
            <a
              key={url}
              href={url}
              onClick={() => ref.current?.close()}
              className={index === i ? 'highlight' : ''}
            >
              {name}
              <ArrowUpRight size={16} />
            </a>
          ))}
          {!items.length && <p>No matching sections or projects.</p>}
        </section>
      </dialog>
    </>
  );
}

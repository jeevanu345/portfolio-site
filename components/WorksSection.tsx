import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import projects from '../data/projects.json';

const works = [
  {
    ...projects.find(p => p.slug === 'raftkv')!,
    text: 'A three-node key-value store built in Rust. Try a write and watch it replicate across the cluster.',
  },
  {
    ...projects.find(p => p.slug === 'tapcart')!,
    text: 'An NFC shopping system that connects each tagged item to mobile checkout and store inventory.',
  },
  {
    ...projects.find(p => p.slug === 'code-repair-agent')!,
    title: 'Code Repair Agent',
    text: 'An AI agent that learns to fix GitHub issues by testing each patch in a fresh Docker container.',
  },
];

export default function WorksSection() {
  return (
    <section id="work" aria-labelledby="works-heading">
      <div className="work-head">
        <h2 id="works-heading">Selected work</h2>
        <Link href="/projects">
          <a className="text-link">
            All projects <ArrowRight size={18} />
          </a>
        </Link>
      </div>
      <div className="works">
        {works.map(work => (
          <article key={work.title} data-reveal>
            <a
              className={'cover ' + work.art}
              aria-label={'Open ' + work.title}
              href={work.demo_url || '/projects/' + work.slug}
            >
              <span aria-hidden="true" />
              <ArrowUpRight size={22} />
            </a>
            <h3>{work.title}</h3>
            <p>{work.text}</p>
            <div className="work-links">
              {work.demo_url && (
                <a href={work.demo_url}>
                  Live site <ArrowUpRight size={16} />
                </a>
              )}
              {work.slug && (
                <Link href={'/projects/' + work.slug}>
                  <a>Case study</a>
                </Link>
              )}
              {work.github_url && (
                <a href={work.github_url}>
                  GitHub <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

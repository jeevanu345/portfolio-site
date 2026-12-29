import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import projects from '../data/projects.json';
import Title from './Title';

const works = [
  projects.find(p => p.slug === 'raftkv')!,
  {
    ...projects.find(p => p.slug === 'tapcart')!,
    tagline:
      'An NFC shopping system that connects each tagged item to mobile checkout and store inventory.',
  },
  {
    ...projects.find(p => p.slug === 'code-repair-agent')!,
    title: 'Code Repair Agent',
    tagline:
      'An AI agent that learns to fix GitHub issues by testing each patch in a fresh Docker container.',
  },
];

export default function WorksSection() {
  return (
    <section id="work" aria-labelledby="works-heading">
      <div className="work-head">
        <Title id="works-heading" text="Selected work" />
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
              className="cover"
              aria-label={'Open ' + work.title}
              href={work.demo_url || '/projects/' + work.slug}
            >
              <img src={work.image} alt={work.imageAlt} />
              <ArrowUpRight size={22} />
            </a>
            <h3>{work.title}</h3>
            <p>{work.tagline}</p>
            <div className="work-links">
              {work.demo_url && (
                <a href={work.demo_url}>
                  Live site <ArrowUpRight size={16} />
                </a>
              )}
              {work.caseStudy && work.slug && (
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

import { ArrowUpRight } from 'lucide-react';
import projects from '../data/projects.json';
import { ProjectArt } from './ProjectCard';

const stories: Record<string, string[]> = {
  book: [
    'NCERT RAG Bot',
    'Ask a Class 10 textbook a question. A local language model uses passages retrieved from the PDFs to answer it.',
  ],
  bowl: [
    'Instant Canteen',
    'Order lunch between classes, pay by UPI and follow the order as the canteen updates its queue.',
  ],
  music: [
    'Music recommendations',
    'Describe a mood and get listening suggestions from a Python desktop app connected to Spotify and YouTube Music.',
  ],
  genome: [
    'Genome visualization',
    'A research visualization tool for comparing variants and exploring differences in protein structures.',
  ],
};
export function Archive() {
  return (
    <section className="archive" id="archive">
      <div className="work-head">
        <h2>More projects</h2>
        <a
          className="text-link"
          href="https://github.com/jeevanu345?tab=repositories"
        >
          GitHub <ArrowUpRight size={17} />
        </a>
      </div>
      {projects
        .filter(item => !item.slug)
        .map(project => (
          <a
            className="archive-item"
            data-reveal
            key={project.github_url}
            href={project.github_url}
          >
            <ProjectArt art={project.art} />
            <div>
              <h3>{stories[project.art]?.[0] || project.title}</h3>
              <p>{stories[project.art]?.[1] || project.tagline}</p>
            </div>
            <small>{project.badges.slice(0, 3).join(' / ')}</small>
            <time>{project.year}</time>
            <ArrowUpRight size={21} />
          </a>
        ))}
    </section>
  );
}

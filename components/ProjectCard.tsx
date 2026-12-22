import { ArrowUpRight, Star } from 'lucide-react';
import Link from 'next/link';

export type ProjectCardProps = {
  title: string;
  art: string;
  tagline: string;
  badges: string[];
  year: number;
  github_url: string;
  demo_url: string;
  stars: number;
  priority: number;
  category: string;
  slug?: string;
  caseStudy?: {
    problem: string;
    architecture: string[];
    evidence: string;
    tradeoff: string;
  };
};

export function ProjectArt({ art }: { art: string }) {
  return (
    <span
      aria-hidden="true"
      className={'project-art ' + art}
      style={{ backgroundImage: 'url(/images/' + art + '.png)' }}
    />
  );
}

export default function ProjectCard(project: ProjectCardProps) {
  return (
    <article id={project.slug} className="project-row">
      <ProjectArt art={project.art} />
      <div>
        <div className="project-year">
          {project.year} · {project.category}
          {project.stars > 0 && (
            <span>
              <Star size={14} /> {project.stars}
            </span>
          )}
        </div>
        <h2>{project.title}</h2>
        <p>{project.tagline}</p>
        <div className="stack">{project.badges.join(' / ')}</div>
      </div>
      <div className="work-links">
        {project.demo_url && (
          <a href={project.demo_url}>
            Live demo <ArrowUpRight size={16} />
          </a>
        )}
        {project.caseStudy && project.slug && (
          <Link href={'/projects/' + project.slug}>
            <a>Case study</a>
          </Link>
        )}
        <a href={project.github_url}>
          GitHub <ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  );
}

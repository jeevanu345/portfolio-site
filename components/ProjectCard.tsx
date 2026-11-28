import Link from 'next/link';
import { ArrowUpRight, Star } from 'lucide-react';

export type ProjectCardProps = {
  title: string;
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

export default function ProjectCard(project: ProjectCardProps) {
  return (
    <article className="portfolio-card">
      <div className="portfolio-card-meta">
        <span>{project.category}</span>
        {project.stars > 0 && (
          <span className="inline-flex items-center gap-1">
            <Star size={14} aria-hidden="true" /> {project.stars} stars
          </span>
        )}
      </div>
      <h3>{project.title}</h3>
      <p>{project.tagline}</p>
      <ul className="portfolio-tags" aria-label="Technologies">
        {project.badges.map(badge => (
          <li key={badge}>{badge}</li>
        ))}
      </ul>
      <div className="portfolio-card-actions">
        {project.slug && (
          <Link href={`/projects/${project.slug}`}>
            <a aria-label={`${project.title} case study`}>Case study</a>
          </Link>
        )}
        {project.github_url && (
          <a
            href={project.github_url}
            aria-label={`${project.title} repository`}
          >
            Repository <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        )}
        {project.demo_url && <a href={project.demo_url}>Live demo</a>}
      </div>
    </article>
  );
}

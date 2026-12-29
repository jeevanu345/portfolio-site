import type { GetStaticPaths, GetStaticProps } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import projects from '../../data/projects.json';
import {
  ProjectShot,
  type ProjectCardProps,
} from '../../components/ProjectCard';

type CaseProject = ProjectCardProps & {
  slug: string;
  caseStudy: NonNullable<ProjectCardProps['caseStudy']>;
};

const caseProjects = projects.filter(
  (project): project is CaseProject & (typeof projects)[number] =>
    Boolean(project.slug && project.caseStudy)
);

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: caseProjects.map(({ slug }) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<{ project: CaseProject }> = async ({
  params,
}) => {
  const project = caseProjects.find(item => item.slug === params?.slug);
  return project ? { props: { project } } : { notFound: true };
};

export default function CaseStudy({ project }: { project: CaseProject }) {
  const { caseStudy } = project;
  return (
    <article className="portfolio-case">
      <Link href="/projects">
        <a className="portfolio-back">
          <ArrowLeft size={16} aria-hidden="true" /> All projects
        </a>
      </Link>
      <header>
        <p className="portfolio-label">{project.category}</p>
        <h1>{project.title}</h1>
        <p>{project.tagline}</p>
        <ProjectShot src={project.image} alt={project.imageAlt} />
        {project.demo_url && (
          <a className="action" href={project.demo_url}>
            Open live demo <ArrowUpRight size={17} />
          </a>
        )}
      </header>
      <section>
        <h2>The problem</h2>
        <p>{caseStudy.problem}</p>
      </section>
      <section>
        <h2>How it works</h2>
        <ol className="portfolio-flow">
          {caseStudy.architecture.map(step => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section>
        <h2>Engineering trade-off</h2>
        <p>{caseStudy.tradeoff}</p>
      </section>
      <section>
        <h2>What you can inspect</h2>
        <p>{caseStudy.evidence}</p>
        <a className="portfolio-cta" href={project.github_url}>
          View repository <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </section>
    </article>
  );
}

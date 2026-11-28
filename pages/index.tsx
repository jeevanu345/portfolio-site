import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import ProjectCard from '../components/ProjectCard';
import WorksSection from '../components/WorksSection';
import projects from '../data/projects.json';

const EmailBox = dynamic(() => import('../components/EmailBox'));
const GitHubStats = dynamic(() => import('../components/GitHubStats'));
const LeetcodeProfile = dynamic(() => import('../components/LeetcodeProfile'));

const featured = projects.filter(project => project.caseStudy);
const skills = [
  ['Systems', 'Rust, Linux, Docker, Kubernetes, AWS'],
  ['AI and data', 'Python, retrieval-augmented generation, model evaluation'],
  ['Web', 'TypeScript, React, Next.js, Node.js, SQL'],
];

export default function Home() {
  const [showStats, setShowStats] = useState(false);

  return (
    <div className="portfolio-home">
      <section className="portfolio-hero" aria-labelledby="intro-title">
        <div>
          <p className="portfolio-label">
            Software engineer · Bengaluru, India
          </p>
          <h1 id="intro-title">
            Jeevan U<span aria-hidden="true">.</span>
          </h1>
          <p className="portfolio-intro">
            I build across distributed systems, applied AI, and the web.
          </p>
          <div className="portfolio-actions">
            <a
              className="portfolio-cta"
              href="#work"
              data-portfolio-event="Selected work"
            >
              View selected work <ArrowDown size={17} aria-hidden="true" />
            </a>
            <Link href="/resume">
              <a
                className="portfolio-cta portfolio-cta-outline"
                data-portfolio-event="Resume open"
              >
                View résumé
              </a>
            </Link>
          </div>
        </div>
        <aside className="portfolio-hero-index" aria-label="Areas of work">
          <p>What I build</p>
          <ul>
            {skills.map(([area, description]) => (
              <li key={area}>
                <strong>{area}</strong>
                <span>{description}</span>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section
        className="portfolio-section"
        id="work"
        aria-labelledby="work-title"
      >
        <div className="portfolio-section-header">
          <h2 id="work-title">Selected work</h2>
          <Link href="/projects">
            <a className="portfolio-text-link">
              All projects <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </Link>
        </div>
        <div className="portfolio-grid">
          {featured.map(project => (
            <ProjectCard key={project.slug} {...project} />
          ))}
        </div>
      </section>

      <WorksSection />

      <section
        className="portfolio-section portfolio-section-split"
        id="about"
        aria-labelledby="about-title"
      >
        <div>
          <h2 id="about-title">About</h2>
          <p>
            I’m a developer based in Bengaluru, interested in how software
            behaves under real conditions. My work spans replicated storage,
            test-driven AI agents, and tools people can use directly.
          </p>
          <p>Outside engineering, I sing, play guitar, and follow football.</p>
        </div>
        <div>
          <h3>Education and research</h3>
          <p>
            <strong>B.E. in Information Science &amp; Engineering</strong>
            <br />
            B.M.S. College of Engineering, Bengaluru
          </p>
          <p>
            <strong>Aislewing: NFC-Based Payment Interface</strong>
            <br />
            Research on a contactless merchant payment architecture.
          </p>
          <details
            className="portfolio-profile-stats"
            onToggle={event =>
              setShowStats(event.currentTarget.hasAttribute('open'))
            }
          >
            <summary>Coding profiles</summary>
            {showStats && (
              <>
                <GitHubStats username="jeevanu345" />
                <LeetcodeProfile />
              </>
            )}
          </details>
        </div>
      </section>

      <section
        className="portfolio-section portfolio-section-split"
        id="contact"
        aria-labelledby="contact-title"
      >
        <div>
          <h2 id="contact-title">Contact</h2>
          <p>Reach out about engineering work, research, or collaboration.</p>
          <div className="portfolio-contact-links">
            <a
              href="mailto:jeevanu345@gmail.com"
              data-portfolio-event="Contact intent"
            >
              jeevanu345@gmail.com
            </a>
            <a href="https://www.linkedin.com/in/jeevanu345/">
              LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <EmailBox />
      </section>
    </div>
  );
}

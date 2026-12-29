import Link from 'next/link';
import { CSSProperties, Fragment, useEffect } from 'react';
import ReactGA from 'react-ga4';
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Code2,
} from 'lucide-react';
import Desk, { LocalTime, desktopURL } from '../components/Desk';
import { Archive } from '../components/FieldNotes';
import Education from '../components/Education';
import WorksSection from '../components/WorksSection';
import EmailBox from '../components/EmailBox';
import GitHubStats from '../components/GitHubStats';
import LeetcodeProfile from '../components/LeetcodeProfile';
import Title from '../components/Title';

const tracking = process.env.NEXT_PUBLIC_TRACKING_ID;
if (tracking) ReactGA.initialize(tracking);

const interests = [
  'Artificial Intelligence and Machine Learning',
  'Large Language Models and Agentic Systems',
  'Retrieval-Augmented Generation',
  'Distributed Systems',
  'Backend and Systems Engineering',
  'Developer Tools and Infrastructure',
  'Cloud-Native Systems',
  'Full-Stack Engineering',
  'Observability and Reliability',
  'Efficient AI Inference',
];

// Keeps the comma-separated list as text while letting each tool move.
function Tools({ list }: { list: string }) {
  const tools = list.split(', ');
  return (
    <>
      {tools.map((tool, i) => (
        <Fragment key={tool}>
          {i > 0 && ' '}
          <span className="tool-item">
            <span className="tool" style={{ '--i': i } as CSSProperties}>
              {tool}
            </span>
            {i < tools.length - 1 && ','}
          </span>
        </Fragment>
      ))}
    </>
  );
}

export default function Home() {
  useEffect(() => {
    if (tracking)
      ReactGA.send({ hitType: 'pageview', page: '/', title: 'Home' });
    if (
      !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('arrive');
        observer.unobserve(entry.target);
      }
    });
    document
      .querySelectorAll('[data-reveal]')
      .forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section className="intro" aria-label="Introduction">
        <div className="intro-copy">
          <LocalTime />
          <h1 aria-label="Jeevan U">
            <span aria-hidden="true" className="name-piece">
              Jeevan
            </span>{' '}
            <span aria-hidden="true" className="name-piece">
              U
            </span>
            <span aria-hidden="true" className="name-dot">
              .
            </span>
          </h1>
          <h2>Software engineer</h2>
          <p>I build distributed systems, AI tools, and web apps.</p>
          <div className="actions">
            <a className="action" href="#work">
              View my work <ArrowDown size={18} />
            </a>
            <a href="https://github.com/jeevanu345" aria-label="GitHub">
              <Github />
            </a>
            <a
              href="https://www.linkedin.com/in/jeevanu345/"
              aria-label="LinkedIn"
            >
              <Linkedin />
            </a>
            <a href="mailto:jeevanu345@gmail.com" aria-label="Email Jeevan">
              <Mail />
            </a>
          </div>
        </div>
        <Desk />
      </section>
      <WorksSection />
      <Archive />
      <Education />
      <section id="about" className="spread" data-reveal>
        <div data-motion="stagger">
          <Title text="About me" />
          <p className="about-name">Jeevan U</p>
          <p className="about-focus">
            Software Engineering · AI Systems · Distributed Systems
          </p>
          <p>
            Software engineer focused on artificial intelligence, distributed
            systems, developer infrastructure, and full-stack engineering.
          </p>
          <div className="about-links">
            <a
              className="text-link"
              href="https://www.linkedin.com/in/jeevanu345/"
            >
              LinkedIn <ArrowUpRight size={17} />
            </a>
            <a className="text-link" href="https://github.com/jeevanu345">
              GitHub <ArrowUpRight size={17} />
            </a>
          </div>
          <h3 className="about-engineering">Engineering</h3>
          <p>My work and interests span:</p>
          <ul className="interests">
            {interests.map((area, i) => (
              <li key={area} style={{ '--i': i } as CSSProperties}>
                {area}
              </li>
            ))}
          </ul>
          <p>
            I studied Information Science and Engineering at B.M.S. College of
            Engineering in Bengaluru. My projects range from an NFC checkout
            system to an AI agent that tests its own code changes.
          </p>
          <p>
            Outside of software, I sing, play guitar and follow football. I
            speak Kannada, English and Hindi.
          </p>
          <div className="actions">
            <Link href="/resume">
              <a className="text-link">
                View resume <ArrowUpRight size={17} />
              </a>
            </Link>
            <GitHubStats username="jeevanu345" />
          </div>
          <a
            className="text-link"
            href={desktopURL + '?app=vscode&repo=regular'}
          >
            <Code2 size={18} /> Explore this site in VS Code
          </a>
        </div>
        <div className="toolkit-column">
          <Title text="My toolkit" />
          <dl className="toolkit" data-motion="toolkit">
            <dt>Languages</dt>
            <dd>
              <Tools list="Rust, Python, C++, C, Java, JavaScript, TypeScript" />
            </dd>
            <dt>Web &amp; data</dt>
            <dd>
              <Tools list="React, Node.js, Express, Tailwind CSS, PostgreSQL, MySQL, MongoDB" />
            </dd>
            <dt>Systems</dt>
            <dd>
              <Tools list="Linux, Docker, Kubernetes, AWS, HTTP, TCP/IP" />
            </dd>
            <dt>Data science</dt>
            <dd>
              <Tools list="NumPy, Pandas, SciPy, Matplotlib, Seaborn, Plotly, Jupyter, Streamlit" />
            </dd>
            <dt>Machine learning</dt>
            <dd>
              <Tools list="Scikit-learn, PyTorch, Hugging Face Transformers, PEFT, TRL, OpenCV, scikit-image" />
            </dd>
          </dl>
        </div>
      </section>
      <section className="spread practice" id="practice" data-reveal>
        <div data-motion="stagger">
          <Title text="Coding practice" />
          <p>I use LeetCode to practice algorithms and data structures.</p>
          <a className="text-link" href="https://leetcode.com/u/jeevanu345/">
            View LeetCode <ArrowUpRight size={17} />
          </a>
        </div>
        <LeetcodeProfile />
      </section>
      <section
        className="spread contact"
        id="contact"
        aria-labelledby="contact-heading"
        data-reveal
      >
        <div data-motion="stagger">
          <Title id="contact-heading" text="Get in touch" />
          <p>
            Have a project in mind or a question about my work?{' '}
            <a className="text-link" href="mailto:jeevanu345@gmail.com">
              jeevanu345@gmail.com <ArrowUpRight size={18} aria-hidden />
            </a>
          </p>
        </div>
        <EmailBox />
      </section>
    </>
  );
}

import Link from 'next/link';
import { useEffect } from 'react';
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
import { ReplicaDemo, Archive } from '../components/FieldNotes';
import Education from '../components/Education';
import WorksSection from '../components/WorksSection';
import EmailBox from '../components/EmailBox';
import GitHubStats from '../components/GitHubStats';
import LeetcodeProfile from '../components/LeetcodeProfile';

const tracking = process.env.NEXT_PUBLIC_TRACKING_ID;
if (tracking) ReactGA.initialize(tracking);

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
          <p>
            I build distributed systems, AI tools, and web apps. With{' '}
            <a className="intro-project" href="https://raftkv.app">
              RaftKV
            </a>
            , you can watch three servers agree on each write.
          </p>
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
      <ReplicaDemo />
      <Archive />
      <Education />
      <section id="about" className="spread" data-reveal>
        <div>
          <h2>About me</h2>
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
        <div>
          <h2>My toolkit</h2>
          <dl className="toolkit">
            <dt>Languages</dt>
            <dd>Rust, Python, C++, C, Java, JavaScript, TypeScript</dd>
            <dt>Web &amp; data</dt>
            <dd>
              React, Node.js, Express, Tailwind CSS, PostgreSQL, MySQL, MongoDB
            </dd>
            <dt>Systems</dt>
            <dd>Linux, Docker, Kubernetes, AWS, HTTP, TCP/IP</dd>
            <dt>Machine learning</dt>
            <dd>Pandas, NumPy, Scikit-learn, Jupyter, Matplotlib, Seaborn</dd>
          </dl>
        </div>
      </section>
      <section className="spread practice" id="practice" data-reveal>
        <div>
          <h2>Coding practice</h2>
          <p>I use LeetCode to practice algorithms and data structures.</p>
          <a className="text-link" href="https://leetcode.com/u/jeevanu345/">
            View LeetCode <ArrowUpRight size={17} />
          </a>
        </div>
        <LeetcodeProfile />
      </section>
      <section className="spread" id="contact" data-reveal>
        <div>
          <h2>Get in touch</h2>
          <p>Have a project in mind or a question about my work?</p>
          <a className="text-link" href="mailto:jeevanu345@gmail.com">
            jeevanu345@gmail.com <ArrowUpRight size={18} />
          </a>
        </div>
        <EmailBox />
      </section>
    </>
  );
}

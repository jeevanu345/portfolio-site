import { useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import projects from '../data/projects.json';
import { ProjectArt } from './ProjectCard';

const stages = [
  [
    'Send a write',
    'The client wants to save a new value. All three servers start with an empty log.',
  ],
  [
    'Replicate',
    'The leader records the request locally. It still needs a second copy before it can acknowledge the write.',
  ],
  [
    'Commit',
    'One follower has copied the entry. Two of three servers now have it, enough for a majority.',
  ],
  [
    'Catch up',
    'The leader commits the entry and replies to the client. The slower follower can still catch up.',
  ],
  [
    'Replay',
    'All three servers have the same entry. The client only had to wait for a majority.',
  ],
];
export function ReplicaDemo() {
  const [step, setStep] = useState(0);
  return (
    <section className="spread replica" id="raft" data-reveal>
      <div>
        <small>RaftKV / Interactive walkthrough</small>
        <h2>What happens when you save a key?</h2>
        <p>
          Step through one write to a three-server cluster. Watch when the
          client gets a response.
        </p>
        <a className="text-link" href="https://raftkv.app">
          Try the live cluster <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="sim">
        <code>
          SET city Bengaluru <span>{step >= 3 ? '✓ OK' : step ? '…' : ''}</span>
        </code>
        <div className="replicas">
          {['Leader', 'Follower A', 'Follower B'].map((label, i) => {
            const received = step >= [1, 2, 4][i];
            return (
              <div key={label}>
                <b>{label}</b>
                <span
                  className={received ? 'received' : ''}
                  key={String(received)}
                >
                  {received ? 'Bengaluru' : '—'}
                </span>
              </div>
            );
          })}
        </div>
        <p aria-live="polite">{stages[step][1]}</p>
        <div>
          <button
            className="action"
            onClick={() => setStep((step + 1) % stages.length)}
          >
            {stages[step][0]} {step === 4 && <RotateCcw size={16} />}
          </button>
          <small>Step {step + 1} / 5</small>
        </div>
      </div>
    </section>
  );
}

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
        .filter(item => !item.caseStudy)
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

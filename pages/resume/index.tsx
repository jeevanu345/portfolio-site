import { Printer } from 'lucide-react';
import Link from 'next/link';
import projects from '../../data/projects.json';

export default function Resume() {
  return (
    <article className="cv">
      <button onClick={() => window.print()} className="action">
        <Printer size={17} /> Print or save PDF
      </button>
      <h1>Jeevan U Gowda</h1>
      <p>
        Bengaluru, India ·{' '}
        <a href="mailto:jeevanu345@gmail.com">jeevanu345@gmail.com</a> ·{' '}
        <a href="https://github.com/jeevanu345">GitHub</a> ·{' '}
        <a href="https://www.linkedin.com/in/jeevanu345/">LinkedIn</a>
      </p>
      <h2>Education</h2>
      <h3>B.M.S. College of Engineering, Bengaluru</h3>
      <p>B.E. in Information Science &amp; Engineering, VTU · 2022–2026</p>
      <p>
        Coursework in algorithms, databases, operating systems, networking,
        software engineering and machine learning.
      </p>
      <p>Class XII · Karnataka State Board, 2022 / Class X · CBSE, 2020</p>
      <h2>Selected projects</h2>
      {projects
        .filter(p => p.slug)
        .map(p => (
          <section key={p.slug}>
            <h3>
              {p.caseStudy ? (
                <Link href={'/projects/' + p.slug}>
                  <a>{p.title}</a>
                </Link>
              ) : (
                p.title
              )}
            </h3>
            <p>{p.tagline}</p>
            <a href={p.github_url}>Repository ↗</a>{' '}
            {p.demo_url && <a href={p.demo_url}>Live demo ↗</a>}
          </section>
        ))}
      <h2>Research</h2>
      <section>
        <h3>
          HardRoute: Hardware-State-Aware Mixture-of-Experts Routing with
          Per-Token Energy Budgets
        </h3>
        <p>Being published via BMSCE Research and Development Centre</p>
        <p>
          Proposed HardRoute, a runtime Mixture-of-Experts router that
          conditions expert selection on device telemetry (battery level,
          temperature, frequency state) through a telemetry-conditioned gate
          bias and a per-token cost budget, trained with knowledge-distilled
          fine-tuning and a differentiable cost penalty. In simulation, it
          reduced modeled expert energy compared with static routing, at some
          cost in perplexity, and gained on a total-efficiency proxy.
        </p>
      </section>
      <section>
        <h3>TapCart · NFC payment interface</h3>
        <p>
          Proposed an architecture for contactless merchant payments without
          extra hardware in April 2025.
        </p>
      </section>
      <h2>Skills</h2>
      <p>
        Rust, Python, C++, Java, TypeScript, React, Node.js, PostgreSQL, Docker,
        Kubernetes, AWS and Linux.
      </p>
      <p>
        Data science: NumPy, Pandas, SciPy, Matplotlib, Seaborn, Plotly, Jupyter
        and Streamlit.
      </p>
      <p>
        Machine learning: Scikit-learn, PyTorch, Hugging Face Transformers,
        PEFT, TRL, OpenCV and scikit-image.
      </p>
      <p>English, Kannada and Hindi</p>
    </article>
  );
}

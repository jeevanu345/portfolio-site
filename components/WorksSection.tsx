import { ArrowUpRight } from 'lucide-react';

export default function WorksSection() {
  return (
    <section
      className="portfolio-other-work"
      aria-labelledby="other-work-title"
    >
      <div>
        <h2 id="other-work-title">Also building</h2>
        <p>
          <strong>Renure AI</strong> is an embroidery workspace that turns
          artwork into editable stitch plans and Tajima DST files.
        </p>
      </div>
      <a className="portfolio-text-link" href="https://renure.app">
        Visit Renure AI <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </section>
  );
}

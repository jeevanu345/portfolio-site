import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="portfolio-projects">
      <header className="portfolio-page-header">
        <h1 className="glitch">Page not found</h1>
        <p>
          Find Jeevan’s work in the project index or return to the portfolio.
        </p>
      </header>
      <div className="portfolio-actions">
        <Link href="/projects">
          <a className="portfolio-cta">Browse projects</a>
        </Link>
        <Link href="/">
          <a className="portfolio-cta portfolio-cta-outline">Go home</a>
        </Link>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import ProjectCard from '../../components/ProjectCard';
import projects from '../../data/projects.json';
import { fetchProjectsStar } from '../../helpers/helpers';

export default function Projects() {
  const router = useRouter();
  const [enriched, setEnriched] = useState(projects);
  const query = typeof router.query.q === 'string' ? router.query.q : '';
  const sort =
    router.query.sort === 'year' || router.query.sort === 'stars'
      ? router.query.sort
      : 'priority';
  const [search, setSearch] = useState(query);

  useEffect(() => setSearch(query), [query]);

  useEffect(() => {
    if (sort !== 'stars') return;
    const request = new AbortController();
    fetchProjectsStar(request.signal).then(result => {
      if (!request.signal.aborted) setEnriched(result);
    });
    return () => request.abort();
  }, [sort]);

  const results = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return enriched
      .filter(project =>
        [project.title, project.category, ...project.badges].some(value =>
          value.toLocaleLowerCase().includes(term)
        )
      )
      .sort((a, b) => b[sort] - a[sort] || b.priority - a.priority);
  }, [enriched, search, sort]);

  function updateFilters(
    nextSearch: string,
    nextSort: string,
    history: 'push' | 'replace'
  ) {
    const filters: Record<string, string> = {};
    if (nextSearch) filters.q = nextSearch;
    if (nextSort !== 'priority') filters.sort = nextSort;
    void router[history]({ pathname: '/projects', query: filters }, undefined, {
      shallow: true,
      scroll: false,
    });
  }

  return (
    <div className="portfolio-projects">
      <header className="portfolio-page-header">
        <h1>Projects</h1>
        <p>
          Software projects across distributed systems, applied AI, and product
          engineering.
        </p>
      </header>
      <div className="portfolio-filters">
        <label>
          Search projects
          <input
            type="search"
            value={search}
            placeholder="Name or technology"
            onChange={event => {
              const value = event.target.value;
              setSearch(value);
              updateFilters(value, sort, 'replace');
            }}
          />
        </label>
        <label>
          Sort by
          <select
            value={sort}
            onChange={event =>
              updateFilters(search, event.target.value, 'push')
            }
          >
            <option value="priority">Featured</option>
            <option value="year">Newest</option>
            <option value="stars">GitHub stars</option>
          </select>
        </label>
      </div>
      <p className="portfolio-count" role="status">
        {results.length} {results.length === 1 ? 'project' : 'projects'}
      </p>
      {results.length ? (
        <div className="portfolio-grid">
          {results.map(project => (
            <ProjectCard key={project.github_url} {...project} />
          ))}
        </div>
      ) : (
        <div className="portfolio-empty">
          <h2>No matching projects</h2>
          <button
            type="button"
            className="portfolio-cta"
            onClick={() => {
              setSearch('');
              updateFilters('', sort, 'push');
            }}
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}

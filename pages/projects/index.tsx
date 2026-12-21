import { useContext, useEffect, useState } from 'react';
import ProjectCard from '../../components/ProjectCard';
import { ProjectListContext } from '../../context';
import { fetchProjectsStar } from '../../helpers/helpers';
import { selectProjects } from '../../lib/select-projects';
import type { ProjectCardProps } from '../../components/ProjectCard';

export default function Projects() {
  const { projectList, setProjectList } = useContext(ProjectListContext);
  const [order, setOrder] = useState('priority');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetchProjectsStar(controller.signal).then(items => {
      if (!controller.signal.aborted) setProjectList(items);
    });
    return () => controller.abort();
  }, [setProjectList]);
  const visible: ProjectCardProps[] = selectProjects(projectList, query, order);
  return (
    <section className="catalog">
      <h1>Projects</h1>
      <div className="filters">
        <label>
          Search projects or technologies
          <input
            type="search"
            placeholder="Try Rust or TapCart"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </label>
        <label>
          Sort by
          <select value={order} onChange={e => setOrder(e.target.value)}>
            <option value="priority">Jeevan’s favorites</option>
            <option value="year">Year</option>
            <option value="stars">Stars</option>
          </select>
        </label>
      </div>
      <p role="status">
        {visible.length
          ? visible.length + ' of ' + projectList.length + ' projects'
          : 'No matching projects. '}
        {!visible.length && (
          <button onClick={() => setQuery('')}>Clear search</button>
        )}
      </p>
      {visible.map(p => (
        <ProjectCard key={p.github_url} {...p} />
      ))}
    </section>
  );
}

import { CalendarDays, Heart, Search, Star } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { useContext, useEffect, useState } from 'react';
import ProjectCard from '../../components/ProjectCard';
import { ProjectListContext } from '../../context';
import { fetchProjectsStar } from '../../helpers/helpers';
import { selectProjects } from '../../lib/select-projects';
import type { ProjectCardProps } from '../../components/ProjectCard';

const sortOptions = [
  { value: 'priority', label: 'Jeevan’s favorites', Icon: Heart },
  { value: 'year', label: 'Year', Icon: CalendarDays },
  { value: 'stars', label: 'Stars', Icon: Star },
];

export default function Projects() {
  const { projectList, setProjectList } = useContext(ProjectListContext);
  const [order, setOrder] = useState(sortOptions[0].value);
  const selected = sortOptions.find(option => option.value === order)!;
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
          <span className="project-search">
            <Search aria-hidden size={18} />
            <input
              type="search"
              placeholder="Try Rust or TapCart"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </span>
        </label>
        <div className="project-sort">
          <label htmlFor="project-order">Sort by</label>
          <Select value={order} onValueChange={setOrder}>
            <SelectTrigger id="project-order">
              <SelectValue>
                <span className="sort-choice">
                  <selected.Icon size={17} aria-hidden />
                  {selected.label}
                </span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end" className="sort-menu">
              {sortOptions.map(({ value, label, Icon }) => (
                <SelectItem key={value} value={value} textValue={label}>
                  <span className="sort-choice">
                    <Icon size={17} aria-hidden />
                    {label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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

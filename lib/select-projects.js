// Filter the current data before sorting so late star counts never clear a query.
function selectProjects(projects, query, order) {
  const term = query.trim().toLowerCase();
  return projects
    .filter(project =>
      [project.title, ...project.badges].some(label =>
        label.toLowerCase().includes(term)
      )
    )
    .sort((a, b) => b[order] - a[order] || b.priority - a.priority);
}

module.exports = { selectProjects };

import projects from '../../data/projects.json';
import type { NextApiRequest, NextApiResponse } from 'next';

// One cached snapshot for the home page and the project catalog.
export default async function summary(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 4500);
  async function read(path: string) {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
    };
    if (process.env.GITHUB_PERSONAL_ACCESS_TOKEN) {
      headers.Authorization =
        'Bearer ' + process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
    }
    try {
      const response = await fetch(
        'https://api.github.com/users/jeevanu345' + path,
        {
          signal: abort.signal,
          headers,
          redirect: 'error',
        }
      );
      if (response.ok) return await response.json();
    } catch {
      // A profile link and local project data are always available.
    }
    return null;
  }
  const [user, repos] = await Promise.all([
    read(''),
    read('/repos?type=owner&per_page=100'),
  ]);
  clearTimeout(timer);
  const counts: Record<string, number> = {};
  let stars = 0;
  if (Array.isArray(repos)) {
    for (const repo of repos) {
      if (
        repo?.private === false &&
        typeof repo.name === 'string' &&
        Number.isSafeInteger(repo.stargazers_count)
      ) {
        if (projects.some(p => p.github_url.endsWith('/' + repo.name)))
          counts[repo.name] = repo.stargazers_count;
        stars += repo.stargazers_count;
      }
    }
  }
  res.setHeader(
    'Cache-Control',
    user && Array.isArray(repos)
      ? 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600'
      : 'public, max-age=60'
  );
  return res.status(200).json({
    followers: typeof user?.followers === 'number' ? user.followers : 0,
    stars,
    counts,
  });
}

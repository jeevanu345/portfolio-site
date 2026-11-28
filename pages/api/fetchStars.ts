import type { NextApiRequest, NextApiResponse } from 'next';
import projects from '../../data/projects.json';

const allowedRepos = new Map(
  projects.map(project => [
    project.github_url.replace(
      'https://github.com/',
      'https://api.github.com/repos/'
    ),
    project.github_url,
  ])
);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  const repoUrl = req.query.repoUrl;
  const source =
    typeof repoUrl === 'string' ? allowedRepos.get(repoUrl) : undefined;
  if (!source || typeof repoUrl !== 'string') {
    return res.status(400).json({ message: 'Unknown project' });
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (process.env.GITHUB_PERSONAL_ACCESS_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_PERSONAL_ACCESS_TOKEN}`;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(repoUrl, {
      headers,
      redirect: 'error',
      signal: controller.signal,
    });
    if (response.ok) {
      const result = await response.json();
      if (typeof result.stargazers_count === 'number') {
        res.setHeader(
          'Cache-Control',
          'public, s-maxage=900, stale-while-revalidate=3600'
        );
        return res
          .status(200)
          .json({ stars: result.stargazers_count, html_url: source });
      }
    }
  } catch {
    // Optional star counts must not block the project catalog.
  } finally {
    clearTimeout(timeout);
  }
  return res
    .status(503)
    .json({ message: 'GitHub stars are temporarily unavailable' });
}

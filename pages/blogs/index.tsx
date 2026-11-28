import type { NextPage } from 'next';
import path from 'path';
import fs from 'fs';
import matter from 'gray-matter';
import BlogPost from '../../components/BlogPost';
import type FrontMatter from '../../interfaces/FrontMatter';
import ReactGA from 'react-ga4';
import { useEffect } from 'react';

type Props = {
  blogList: Array<{
    slug: string;
    frontmatter: FrontMatter;
  }>;
};

const Blogs: NextPage<Props> = ({ blogList }) => {
  useEffect(() => {
    // google analytics
    ReactGA.send({ hitType: 'pageview', page: '/blogs', title: 'Blogs page' });
  }, []);
  return (
    <section className="portfolio-projects">
      <header className="portfolio-page-header">
        <h1>Writing</h1>
      </header>
      {blogList.length ? (
        blogList.map(({ slug, frontmatter }) => (
          <BlogPost key={slug} link={slug} frontmatter={frontmatter} />
        ))
      ) : (
        <p>There are no published articles yet.</p>
      )}
    </section>
  );
};

export default Blogs;

export async function getStaticProps() {
  const blogs = fs
    .readdirSync(path.join('blogs'))
    .filter(file => file.endsWith('.mdx') && file !== 'sample.mdx');
  const blogList = blogs.map(blog => {
    const slug = blog.replace('.mdx', '');
    const fileData = fs.readFileSync(path.join('blogs', blog), 'utf-8');
    let { data: frontmatter } = matter(fileData);
    return {
      slug,
      frontmatter: {
        title: frontmatter.title,
        publishedAt: Math.floor(frontmatter.publishedAt / 1000),
      },
    };
  });

  return {
    props: {
      blogList,
    },
  };
}

import { GetServerSideProps } from 'next';

const SITE_URL = 'https://stayhere.ai';

function generateSiteMap() {
  const staticPages = [
    { path: '', changefreq: 'daily', priority: '1.0' },
    { path: '/deals', changefreq: 'weekly', priority: '0.8' },
    { path: '/login', changefreq: 'monthly', priority: '0.5' },
    { path: '/signup', changefreq: 'monthly', priority: '0.5' }
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPages
    .map((page) => {
      return `
    <url>
      <loc>${SITE_URL}${page.path}</loc>
      <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
      <changefreq>${page.changefreq}</changefreq>
      <priority>${page.priority}</priority>
    </url>`;
    })
    .join('')}
</urlset>`;
}

function SiteMap() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const sitemap = generateSiteMap();

  res.setHeader('Content-Type', 'text/xml');
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
};

export default SiteMap;

import fs from 'node:fs';
import path from 'node:path';

const siteUrl = process.env.VITE_SITE_URL || 'https://www.cloz-design.com';
const rootDir = path.resolve(process.cwd(), '..', '..');
const manifestPath = path.join(rootDir, 'apps', 'api', 'imported-templates.manifest.json');
const outputPath = path.join(process.cwd(), 'public', 'sitemap.xml');

const staticUrls = [
  { loc: `${siteUrl}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${siteUrl}/mockups`, changefreq: 'daily', priority: '0.9' },
  { loc: `${siteUrl}/resources`, changefreq: 'daily', priority: '0.85' },
  { loc: `${siteUrl}/resources/clo3d-templates`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${siteUrl}/resources/clo3d-templates/t-shirts`, changefreq: 'weekly', priority: '0.76' },
  { loc: `${siteUrl}/resources/clo3d-templates/jackets`, changefreq: 'weekly', priority: '0.76' },
  { loc: `${siteUrl}/resources/clo3d-templates/hoodies`, changefreq: 'weekly', priority: '0.76' },
  { loc: `${siteUrl}/resources/zprj-downloads`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${siteUrl}/resources/3d-garment-patterns`, changefreq: 'weekly', priority: '0.78' },
  { loc: `${siteUrl}/blog`, changefreq: 'weekly', priority: '0.78' },
  { loc: `${siteUrl}/blog/how-to-use-clo3d-for-beginners`, changefreq: 'weekly', priority: '0.72' },
  { loc: `${siteUrl}/blog/how-to-open-zprj-files`, changefreq: 'weekly', priority: '0.72' },
  { loc: `${siteUrl}/blog/clo3d-vs-zbrush-for-fashion-design`, changefreq: 'weekly', priority: '0.72' },
  { loc: `${siteUrl}/pricing`, changefreq: 'weekly', priority: '0.7' }
];

const normalizeDate = (value) => {
  if (!value) return new Date().toISOString().split('T')[0];
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? new Date().toISOString().split('T')[0]
    : parsed.toISOString().split('T')[0];
};

const escapeXml = (value) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

let manifest = [];

if (fs.existsSync(manifestPath)) {
  manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
}

const templateUrls = Array.isArray(manifest)
  ? manifest
      .filter((item) => item && item.slug)
      .map((item) => ({
        loc: `${siteUrl}/mockups/${item.slug}`,
        changefreq: 'weekly',
        priority: '0.8',
        lastmod: normalizeDate(item.updatedAt || item.createdAt)
      }))
  : [];

const resourceDetailUrls = Array.isArray(manifest)
  ? manifest
      .filter((item) => item && item.slug)
      .map((item) => ({
        loc: `${siteUrl}/resource-detail/${item.slug}`,
        changefreq: 'weekly',
        priority: '0.76',
        lastmod: normalizeDate(item.updatedAt || item.createdAt)
      }))
  : [];

const categoryUrls = Array.isArray(manifest)
  ? Array.from(
      new Map(
        manifest
          .map((item) => item?.category)
          .filter((category) => category?.slug)
          .map((category) => [category.slug, category])
      ).values()
    ).map((category) => ({
      loc: `${siteUrl}/mockups/${category.slug}`,
      changefreq: 'weekly',
      priority: '0.82',
      lastmod: normalizeDate()
    }))
  : [];

const urls = [...staticUrls, ...categoryUrls, ...templateUrls, ...resourceDetailUrls];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod || normalizeDate()}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

fs.writeFileSync(outputPath, xml);
console.log(`Generated sitemap with ${urls.length} URLs at ${outputPath}`);

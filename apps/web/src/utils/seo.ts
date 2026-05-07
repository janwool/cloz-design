const SITE_NAME = 'Cloz Design';
const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://www.cloz-design.com';
const DEFAULT_TITLE = 'Cloz Design | Online 3D Clothing Design, CLO3D Mockups & ZPRJ Resources';
const DEFAULT_DESCRIPTION = 'Design garments online in 3D, explore CLO3D mockups, and download ZPRJ-ready fashion resources for digital apparel design, mockups, and creative workflows.';
const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export interface SeoConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  robots?: string;
  canonical?: string;
  image?: string;
  type?: string;
}

const ensureAbsoluteUrl = (value?: string) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;

  try {
    return new URL(value, SITE_URL).toString();
  } catch {
    return value;
  }
};

const upsertMeta = (key: 'name' | 'property', value: string, content: string) => {
  let element = document.head.querySelector(`meta[${key}="${value}"]`) as HTMLMetaElement | null;

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(key, value);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
};

const upsertLink = (rel: string, href: string) => {
  let element = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }

  element.setAttribute('href', href);
};

export const buildCanonicalUrl = (path?: string) => {
  const target = path || (typeof window !== 'undefined' ? window.location.pathname : '/');
  return ensureAbsoluteUrl(target);
};

export const applySeo = (config: SeoConfig = {}) => {
  const title = config.title || DEFAULT_TITLE;
  const description = config.description || DEFAULT_DESCRIPTION;
  const canonical = ensureAbsoluteUrl(config.canonical || buildCanonicalUrl());
  const robots = config.robots || DEFAULT_ROBOTS;
  const image = ensureAbsoluteUrl(config.image);
  const type = config.type || 'website';

  document.title = title;

  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robots);
  upsertMeta('name', 'keywords', (config.keywords || []).join(', '));

  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:type', type);
  upsertMeta('property', 'og:url', canonical);

  upsertMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);

  if (image) {
    upsertMeta('property', 'og:image', image);
    upsertMeta('name', 'twitter:image', image);
  }

  upsertLink('canonical', canonical);
};

export const setStructuredData = (id: string, payload: Record<string, unknown> | Array<Record<string, unknown>>) => {
  let element = document.getElementById(id) as HTMLScriptElement | null;

  if (!element) {
    element = document.createElement('script');
    element.id = id;
    element.type = 'application/ld+json';
    document.head.appendChild(element);
  }

  element.textContent = JSON.stringify(payload);
};

export const getDefaultSeo = (): SeoConfig => ({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  canonical: SITE_URL
});

export const getSiteUrl = () => SITE_URL;

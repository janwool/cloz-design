import fs from 'node:fs';
import path from 'node:path';

const siteUrl = process.env.VITE_SITE_URL || 'https://www.cloz-design.com';
const appDir = process.cwd();
const rootDir = path.resolve(appDir, '..', '..');
const distDir = path.join(appDir, 'dist');
const distIndexPath = path.join(distDir, 'index.html');
const exportsDir = path.join(rootDir, 'exports');

const findLatestExport = (prefix) => {
  if (!fs.existsSync(exportsDir)) {
    return '';
  }

  const candidates = fs
    .readdirSync(exportsDir)
    .filter((file) => file.startsWith(prefix) && file.endsWith('.json'))
    .sort();

  if (!candidates.length) {
    return '';
  }

  return path.join(exportsDir, candidates[candidates.length - 1]);
};

const seoDraftPath = findLatestExport('mockup-visual-seo-full-draft-');
const mockupDataPath = findLatestExport('production-mockups-full-');
const manifestPath = path.join(rootDir, 'apps', 'api', 'imported-templates.manifest.json');

if (!seoDraftPath || !mockupDataPath) {
  console.warn(`Skipping mockup prerender: export data not found in ${exportsDir}`);
  process.exit(0);
}

const seoDraft = JSON.parse(fs.readFileSync(seoDraftPath, 'utf8'));
const mockupData = JSON.parse(fs.readFileSync(mockupDataPath, 'utf8'));
const importManifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : [];
const routeHtmlCache = new Map();

const getRouteHtml = (routePath = '/', fallbackRoutePath = '/') => {
  const normalized = routePath.replace(/^\/+|\/+$/g, '');
  const htmlPath = normalized
    ? path.join(distDir, normalized, 'index.html')
    : distIndexPath;

  if (routeHtmlCache.has(htmlPath)) {
    return routeHtmlCache.get(htmlPath);
  }

  if (fs.existsSync(htmlPath)) {
    const html = fs.readFileSync(htmlPath, 'utf8');
    routeHtmlCache.set(htmlPath, html);
    return html;
  }

  if (fallbackRoutePath && fallbackRoutePath !== routePath) {
    return getRouteHtml(fallbackRoutePath);
  }

  const html = fs.readFileSync(distIndexPath, 'utf8');
  routeHtmlCache.set(distIndexPath, html);
  return html;
};

const categorySeoDataPath = path.join(appDir, 'scripts', 'category-seo-data.json');
const categorySeoData = fs.existsSync(categorySeoDataPath)
  ? JSON.parse(fs.readFileSync(categorySeoDataPath, 'utf8'))
  : {};

const categoryContentDataPath = path.join(appDir, 'scripts', 'category-content-data.json');
const categoryContentData = fs.existsSync(categoryContentDataPath)
  ? JSON.parse(fs.readFileSync(categoryContentDataPath, 'utf8'))
  : {};

const getCategoryContent = (slug) => {
  const mappedSlug = categorySeoSlugMap[slug];
  if (!mappedSlug) return null;
  return categoryContentData[mappedSlug] || null;
};

const categorySeoSlugMap = {
  'bags': 'bags',
  'coats': 'coats-trench-coats',
  'hoodies': 'hoodies-sweatshirts',
  'jackets': 'jackets',
  'leather-jackets': 'jackets',
  'outerwear': 'jackets',
  'pants': 'pants',
  'shirts': 'shirt',
  'suit-jackets': 'blazers',
  't-shirts': 't-shirt',
  'tank-tops': 'vests-camis',
  'tops': 'tops',
  'trench-coats': 'coats-trench-coats'
};

const getCategorySeoData = (slug) => {
  const seoSlug = categorySeoSlugMap[slug];
  if (!seoSlug) return null;
  return categorySeoData[seoSlug] || null;
};

const seoBySlug = new Map(seoDraft.map((item) => [item.slug, item]));
const categoryMetaBySlug = new Map(
  (Array.isArray(importManifest) ? importManifest : [])
    .map((item) => item?.category)
    .filter((category) => category?.slug)
    .map((category) => [category.slug, category])
);

const categoryBySlug = new Map();

for (const item of mockupData) {
  if (!item?.category) continue;
  const slug = item.category;
  const manifestCategory = categoryMetaBySlug.get(slug) || {};
  const current = categoryBySlug.get(slug) || {
    slug,
    label: slug
      .split('-')
      .filter(Boolean)
      .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
      .join(' '),
    description: '',
    seoTitle: '',
    seoDescription: '',
    keywords: [],
    items: []
  };

  current.label = manifestCategory.label || current.label;
  current.description = manifestCategory.description || current.description;
  current.seoTitle = manifestCategory.seoTitle || current.seoTitle;
  current.seoDescription = manifestCategory.seoDescription || current.seoDescription;
  current.keywords = Array.isArray(manifestCategory.keywords) && manifestCategory.keywords.length
    ? manifestCategory.keywords
    : current.keywords;
  current.items.push(item);
  categoryBySlug.set(slug, current);
}

const categories = Array.from(categoryBySlug.values()).sort((a, b) => a.label.localeCompare(b.label));

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const escapeAttribute = (value = '') => escapeHtml(value);

const truncate = (value = '', max = 160) => {
  const normalized = String(value).replace(/\s+/g, ' ').trim();
  if (normalized.length <= max) return normalized;
  return `${normalized.slice(0, max - 1).trim()}…`;
};

const normalizeImage = (value = '') => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return new URL(value, siteUrl).toString();
};

const ensureDir = (dirPath) => {
  fs.mkdirSync(dirPath, { recursive: true });
};

const writeRouteHtml = (routePath, html) => {
  const normalized = routePath.replace(/^\/+|\/+$/g, '');
  const targetDir = normalized ? path.join(distDir, normalized) : distDir;
  ensureDir(targetDir);
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
};

const normalizeBuilderSections = (seoBuilder, key) => {
  if (seoBuilder?.status !== 'published') return [];
  const sections = seoBuilder?.[key];
  return Array.isArray(sections) ? sections : [];
};

const defaultSectionVariants = {
  hero: 'hero-left',
  logos: 'logos-grid',
  pain: 'pain-stack',
  features: 'features-grid',
  testimonials: 'testimonials-grid',
  scarcity: 'scarcity-counter',
  form: 'form-full',
  faq: 'faq-list',
  cta: 'cta-inline',
  headline: 'hero-left',
  paragraph: 'copy-plain',
  stats: 'stats-grid',
  checklist: 'list-plain'
};

const builderMediaVariants = new Set([
  'hero-split',
  'media-left',
  'media-right',
  'media-steps-left',
  'media-steps-right',
  'media-band',
  'media-offset-left',
  'media-offset-right',
  'media-compare-dual',
  'media-gallery-dual',
  'cta-split'
]);

const getSectionVariant = (section) => defaultSectionVariants[section?.type] ? (section?.variant || defaultSectionVariants[section.type]) : 'copy-plain';

const getItems = (section, fallback = []) =>
  Array.isArray(section?.items) && section.items.length ? section.items : fallback;

const getStats = (section, fallback = []) =>
  Array.isArray(section?.stats) && section.stats.length ? section.stats : fallback;

const getFaqs = (section, fallback = []) =>
  Array.isArray(section?.faqs) && section.faqs.length ? section.faqs : fallback;

const getEditorConfig = (section) => ({
  textStyles: section?.editorConfig?.textStyles || {},
  imageStyles: section?.editorConfig?.imageStyles || {},
  buttonStyles: section?.editorConfig?.buttonStyles || {}
});

const getTextStyleConfig = (section, key) => getEditorConfig(section).textStyles?.[key] || {};
const getImageStyleConfig = (section, key) => getEditorConfig(section).imageStyles?.[key] || {};
const getButtonStyleConfig = (section, key) => getEditorConfig(section).buttonStyles?.[key] || {};

const camelToKebab = (value = '') => value.replace(/[A-Z]/g, (token) => `-${token.toLowerCase()}`);

const renderStyleAttr = (style) => {
  const declarations = Object.entries(style || {})
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([property, value]) => `${camelToKebab(property)}:${String(value)}`);

  return declarations.length ? ` style="${escapeAttribute(declarations.join(';'))}"` : '';
};

const renderTitleAttr = (value = '') =>
  value ? ` title="${escapeAttribute(value)}"` : '';

const getTextStyleAttr = (section, key) => {
  const style = getTextStyleConfig(section, key);
  return renderStyleAttr({
    fontFamily: style.fontFamily || undefined,
    fontSize: style.fontSize ? `${style.fontSize}px` : undefined,
    color: style.color || undefined,
    textAlign: style.textAlign || undefined,
    lineHeight: style.lineHeight ? String(style.lineHeight) : undefined
  });
};

const getImageStyleAttr = (section, key) => {
  const style = getImageStyleConfig(section, key);
  return renderStyleAttr({
    opacity: style.opacity ?? undefined,
    borderRadius: style.radius ? `${style.radius}px` : undefined
  });
};

const getImageTitle = (section, key) =>
  getImageStyleConfig(section, key).title || '';

const getButtonStyleAttr = (section, key) => {
  const style = getButtonStyleConfig(section, key);
  return renderStyleAttr({
    borderRadius: style.radius ? `${style.radius}px` : undefined,
    backgroundColor: style.backgroundColor || undefined,
    borderColor: style.backgroundColor || undefined,
    color: style.textColor || undefined
  });
};

const getButtonIcon = (section, key) =>
  getButtonStyleConfig(section, key).icon || '';

const renderButtonContent = (section, key, label) => `
  ${getButtonIcon(section, key) ? `<span class="prerender-button-icon">${escapeHtml(getButtonIcon(section, key))}</span>` : ''}
  <span class="prerender-button-label">${escapeHtml(label)}</span>
`;

const renderButtonLink = (section, key, label, url, className) => {
  if (!label) return '';
  return `<a class="${className}" href="${escapeAttribute(url || '#')}"${getButtonStyleAttr(section, key)}>${renderButtonContent(section, key, label)}</a>`;
};

const renderButtonElement = (section, key, label, className) =>
  `<button type="button" class="${className}"${getButtonStyleAttr(section, key)}>${renderButtonContent(section, key, label)}</button>`;

const renderBuilderActions = (section) => {
  if (!section?.primaryLabel && !section?.secondaryLabel) return '';
  return `<div class="prerender-actions">
    ${section?.primaryLabel ? renderButtonLink(section, 'primary', section.primaryLabel, section.primaryUrl, 'primary') : ''}
    ${section?.secondaryLabel ? renderButtonLink(section, 'secondary', section.secondaryLabel, section.secondaryUrl, 'secondary') : ''}
  </div>`;
};

const renderFormActions = (section, fallbackLabel = 'Submit') => `
  <div class="prerender-form-actions">
    ${renderButtonElement(section, 'primary', section?.primaryLabel || fallbackLabel, 'prerender-form-submit')}
    ${section?.secondaryLabel ? renderButtonLink(section, 'secondary', section.secondaryLabel, section.secondaryUrl, 'secondary') : ''}
  </div>
`;

const renderFieldShells = (section, fields) =>
  fields.map((field, index) => `
    <label class="prerender-field-shell">
      <span${getTextStyleAttr(section, `form-field-${index}`)}>${escapeHtml(field)}</span>
      <input placeholder="${escapeAttribute(field)}" readonly tabindex="-1" />
    </label>
  `).join('');

const renderMediaFigure = (
  section,
  imageKey,
  imageUrl,
  imageAlt,
  imageCaption,
  captionKey,
  fallbackTitle = 'Section media',
  extraClass = ''
) => {
  const image = normalizeImage(imageUrl || '');
  return `
    <figure class="prerender-builder-media${extraClass ? ` ${extraClass}` : ''}">
      ${image
        ? `<img src="${escapeAttribute(image)}" alt="${escapeAttribute(imageAlt || fallbackTitle)}"${renderTitleAttr(getImageTitle(section, imageKey))}${getImageStyleAttr(section, imageKey)} />`
        : `<div class="prerender-builder-media-fill"${getImageStyleAttr(section, imageKey)}></div>`}
      ${imageCaption ? `<figcaption${getTextStyleAttr(section, captionKey)}>${escapeHtml(imageCaption)}</figcaption>` : ''}
    </figure>
  `;
};

const renderBuilderMedia = (section) => {
  if (!builderMediaVariants.has(getSectionVariant(section))) return '';
  return renderMediaFigure(
    section,
    'primary',
    section?.imageUrl || '',
    section?.imageAlt || '',
    section?.imageCaption || '',
    'image-caption',
    section?.title || 'Section media'
  );
};

const renderSecondaryBuilderMedia = (section) => renderMediaFigure(
  section,
  'secondary',
  section?.secondaryImageUrl || '',
  section?.secondaryImageAlt || '',
  section?.secondaryImageCaption || '',
  'secondary-image-caption',
  section?.title || 'Section media',
  'secondary-media'
);

const renderLegacySection = (section) => {
  const paragraphItems = getItems(section, []);
  const items = getItems(section, ['First point']);
  const stats = getStats(section, [{ label: 'Metric', value: 'Value' }]);
  const isParagraphSteps = ['media-steps-left', 'media-steps-right'].includes(getSectionVariant(section));
  const aux = section?.type === 'paragraph'
    ? paragraphItems.length
      ? `<div class="prerender-builder-aux"><div class="prerender-paragraph-points${isParagraphSteps ? ' is-steps' : ''}">${paragraphItems.map((item, index) => `<article class="prerender-paragraph-point">${isParagraphSteps ? `<span class="prerender-paragraph-step-index">${String(index + 1).padStart(2, '0')}</span>` : ''}<p${getTextStyleAttr(section, `paragraph-item-${index}`)}>${escapeHtml(item)}</p></article>`).join('')}</div></div>`
      : ''
    : section?.type === 'checklist'
      ? `<div class="prerender-builder-aux"><div class="prerender-checklist">${items.map((item, index) => `<div class="prerender-checklist-item"><i></i><p${getTextStyleAttr(section, `checklist-item-${index}`)}>${escapeHtml(item)}</p></div>`).join('')}</div></div>`
    : section?.type === 'stats'
      ? `<div class="prerender-builder-aux"><div class="prerender-stats">${stats.map((item, index) => `<article class="prerender-stat"><strong${getTextStyleAttr(section, `stat-value-${index}`)}>${escapeHtml(item.value || '')}</strong><span${getTextStyleAttr(section, `stat-label-${index}`)}>${escapeHtml(item.label || '')}</span></article>`).join('')}</div></div>`
      : '';

  return `
    <div class="prerender-legacy-shell">
      <div class="prerender-builder-copy">
        ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
        ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
        ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
      </div>
      ${aux}
      ${['media-compare-dual', 'media-gallery-dual'].includes(getSectionVariant(section))
        ? `<div class="prerender-builder-media-pair">${renderBuilderMedia(section)}${renderSecondaryBuilderMedia(section)}</div>`
        : renderBuilderMedia(section)}
    </div>
  `;
};

const renderBuilderSection = (section) => {
  const type = section?.type || 'paragraph';

  if (type === 'hero') {
    const bullets = getItems(section, ['Fast setup', 'Embedded editor', 'Static SEO output']).slice(0, 3);
    const fields = getItems(section, ['Work email', 'Brand name', 'Monthly volume', 'Primary goal']).slice(0, 6);
    return `
      <div class="prerender-hero-shell">
        <div class="prerender-builder-copy prerender-hero-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
          ${bullets.length ? `<div class="prerender-hero-points">${bullets.map((item, index) => `<span class="prerender-hero-point"${getTextStyleAttr(section, `hero-point-${index}`)}>${escapeHtml(item)}</span>`).join('')}</div>` : ''}
        </div>
        <form class="prerender-form prerender-hero-form">
          ${renderFieldShells(section, ['Work email', 'Brand name'].map((field, index) => fields[index] || field))}
          ${renderFormActions(section, 'Get demo')}
        </form>
        ${renderBuilderMedia(section)}
      </div>
    `;
  }

  if (type === 'logos') {
    const items = getItems(section, ['Nike', 'adidas', 'PUMA', 'ASICS', 'On', 'New Balance']).slice(0, 8);
    return `
      <div class="prerender-logos-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
        </div>
        <div class="prerender-logos-list">
          ${items.map((item, index) => `<span class="prerender-logo-wordmark"${getTextStyleAttr(section, `logo-${index}`)}>${escapeHtml(item)}</span>`).join('')}
        </div>
      </div>
    `;
  }

  if (type === 'pain') {
    const items = getItems(section, ['Low-converting detail pages', 'Slow approval loops', 'Fragmented SEO assembly']).slice(0, 4);
    return `
      <div class="prerender-pain-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
        </div>
        <div class="prerender-pain-body">
          <div class="prerender-pain-list">
            ${items.map((item, index) => `<article class="prerender-pain-item"><span class="prerender-pain-mark"></span><p${getTextStyleAttr(section, `pain-${index}`)}>${escapeHtml(item)}</p></article>`).join('')}
          </div>
          <div class="prerender-pain-solution">
            <span class="prerender-solution-kicker">Solution</span>
            ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
            ${renderBuilderActions(section)}
          </div>
        </div>
      </div>
    `;
  }

  if (type === 'features') {
    const stats = getStats(section, [
      { label: 'Visual page builder', value: 'Build SEO content around the fixed editor zone.' },
      { label: 'Embedded editing flow', value: 'Keep browsing and editing on one page.' },
      { label: 'Static publishing', value: 'Save builder content into generated detail pages.' }
    ]).slice(0, 3);
    return `
      <div class="prerender-features-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
        </div>
        <div class="prerender-features-list">
          ${stats.map((item, index) => `<article class="prerender-feature-item"><h3${getTextStyleAttr(section, `feature-label-${index}`)}>${escapeHtml(item.label || '')}</h3><p${getTextStyleAttr(section, `feature-value-${index}`)}>${escapeHtml(item.value || '')}</p></article>`).join('')}
        </div>
      </div>
    `;
  }

  if (type === 'testimonials') {
    const faqs = getFaqs(section, [
      { question: 'Founder, apparel brand', answer: 'The page now ranks and converts instead of acting like a dead-end catalog entry.' },
      { question: 'Creative ops lead', answer: 'Keeping the editor inside the detail page removed one full step from the workflow.' }
    ]).slice(0, 3);
    return `
      <div class="prerender-testimonials-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
        </div>
        <div class="prerender-testimonials-list">
          ${faqs.map((item, index) => `<article class="prerender-testimonial-item"><p class="prerender-testimonial-quote"${getTextStyleAttr(section, `testimonial-quote-${index}`)}>${escapeHtml(item.answer || '')}</p><strong${getTextStyleAttr(section, `testimonial-name-${index}`)}>${escapeHtml(item.question || '')}</strong></article>`).join('')}
        </div>
      </div>
    `;
  }

  if (type === 'scarcity') {
    const stats = getStats(section, [
      { label: 'Days', value: '03' },
      { label: 'Hours', value: '12' },
      { label: 'Spots', value: '18' }
    ]).slice(0, 4);
    const items = getItems(section, ['Early access closes soon', 'Review capacity is limited']).slice(0, 3);
    return `
      <div class="prerender-scarcity-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
        </div>
        <div class="prerender-scarcity-body">
          <div class="prerender-scarcity-countdown">
            ${stats.map((item, index) => `<article class="prerender-countdown-item"><strong${getTextStyleAttr(section, `scarcity-value-${index}`)}>${escapeHtml(item.value || '')}</strong><span${getTextStyleAttr(section, `scarcity-label-${index}`)}>${escapeHtml(item.label || '')}</span></article>`).join('')}
          </div>
          <div class="prerender-scarcity-notes">
            ${items.map((item, index) => `<p class="prerender-scarcity-note"${getTextStyleAttr(section, `scarcity-note-${index}`)}>${escapeHtml(item)}</p>`).join('')}
          </div>
          ${renderBuilderActions(section)}
        </div>
      </div>
    `;
  }

  if (type === 'form') {
    const fields = getItems(section, ['Work email', 'Brand name', 'Monthly volume', 'Primary goal']).slice(0, 6);
    return `
      <div class="prerender-form-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
        </div>
        <form class="prerender-form prerender-lead-form">
          <div class="prerender-lead-form-grid">
            ${renderFieldShells(section, fields)}
          </div>
          ${renderFormActions(section, 'Submit')}
        </form>
      </div>
    `;
  }

  if (type === 'faq') {
    const faqs = getFaqs(section, [
      { question: 'Can the page render before a project exists?', answer: 'Yes. The detail page can stay browsable before the first edit is made.' },
      { question: 'Can published content feed static pages?', answer: 'Yes. Published builder output can be reused by the detail-page rendering flow.' }
    ]);
    return `
      <div class="prerender-faq-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
        </div>
        <div class="prerender-faqs">
          ${faqs.map((item, index) => `<article class="prerender-faq"><h3${getTextStyleAttr(section, `faq-question-${index}`)}>${escapeHtml(item.question || '')}</h3><p${getTextStyleAttr(section, `faq-answer-${index}`)}>${escapeHtml(item.answer || '')}</p></article>`).join('')}
        </div>
      </div>
    `;
  }

  if (type === 'cta') {
    return `
      <div class="prerender-cta-shell">
        <div class="prerender-builder-copy">
          ${section?.eyebrow ? `<span class="prerender-builder-eyebrow"${getTextStyleAttr(section, 'eyebrow')}>${escapeHtml(section.eyebrow)}</span>` : ''}
          ${section?.title ? `<h2${getTextStyleAttr(section, 'title')}>${escapeHtml(section.title)}</h2>` : ''}
          ${section?.text ? `<p class="prerender-builder-text"${getTextStyleAttr(section, 'text')}>${escapeHtml(section.text)}</p>` : ''}
          ${renderBuilderActions(section)}
        </div>
        ${renderBuilderMedia(section)}
      </div>
    `;
  }

  return renderLegacySection(section);
};

const renderBuilderSections = (sections, slotClass = '') => {
  if (!sections.length) return '';
  return `
    <div class="prerender-builder-stack ${slotClass}">
      ${sections.map((section) => `
        <section class="prerender-builder-section align-${section?.align === 'center' ? 'center' : 'left'} type-${escapeAttribute(section?.type || 'paragraph')} variant-${escapeAttribute(getSectionVariant(section))}">
          ${renderBuilderSection(section)}
        </section>
      `).join('')}
    </div>
  `;
};

const renderEditorSlot = () => `
  <section class="prerender-editor-slot" aria-label="Editor preview">
    <div class="prerender-editor-frame">
      <span class="prerender-editor-kicker">Live Editor</span>
      <strong>Interactive editor loads on the detail page</strong>
      <p>This static page keeps the real detail-page structure for SEO while the live product editor renders in-app for browsing and editing.</p>
    </div>
  </section>
`;

const renderFallbackSections = ({ features }) => `
  ${features.length ? `<section class="prerender-section"><h2>Visible Features</h2><ul>${features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join('')}</ul></section>` : ''}
  <section class="prerender-section">
    <h2>Mockup Use Cases</h2>
    <p>Use this mockup for branding previews, online design concepts, product presentation, and apparel visualization workflows.</p>
  </section>
`;

const renderAppShell = ({ title, description, category, image, tags, features, topSections, bottomSections }) => `
<div class="prerender-shell">
  <main class="prerender-main">
    <nav class="prerender-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span>/</span>
      <a href="/mockups">Mockups</a>
      <span>/</span>
      <span>${escapeHtml(category)}</span>
    </nav>
    <section class="prerender-hero">
      <div class="prerender-copy">
        <p class="prerender-kicker">3D garment mockup</p>
        <h1>${escapeHtml(title)}</h1>
        <p class="prerender-description">${escapeHtml(description)}</p>
        ${tags.length ? `<div class="prerender-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
      </div>
      ${image ? `<div class="prerender-media"><img src="${escapeAttribute(image)}" alt="${escapeAttribute(title)}" /></div>` : ''}
    </section>
    ${renderBuilderSections(topSections, 'top')}
    ${renderEditorSlot()}
    ${bottomSections.length ? renderBuilderSections(bottomSections, 'bottom') : renderFallbackSections({ features })}
  </main>
</div>`;

const prerenderStyles = `
<style id="prerender-mockup-styles">
  .prerender-shell{min-height:100vh;background:#fff;color:#1f2937}
  .prerender-main{max-width:1180px;margin:0 auto;padding:120px 28px 72px}
  .prerender-breadcrumb{display:flex;gap:8px;flex-wrap:wrap;font:500 13px/1.5 Outfit,sans-serif;color:#6b7280}
  .prerender-breadcrumb a{color:#374151;text-decoration:none}
  .prerender-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(280px,.9fr);gap:32px;align-items:center;padding-top:24px}
  .prerender-kicker{text-transform:uppercase;letter-spacing:.14em;font:700 11px/1.4 Outfit,sans-serif;color:#0f766e}
  .prerender-hero h1{margin:14px 0 16px;font:600 clamp(36px,4vw,58px)/1.08 "Cormorant Garamond",serif;color:#111827}
  .prerender-description{max-width:760px;font:400 18px/1.8 Outfit,sans-serif;color:#4b5563}
  .prerender-media img{display:block;width:100%;max-width:440px;margin-left:auto;background:#f8fafc}
  .prerender-tags{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
  .prerender-tags span{padding:8px 12px;border:1px solid #dbe4ea;border-radius:999px;font:500 13px/1 Outfit,sans-serif;color:#334155;background:#fff}
  .prerender-section{margin-top:40px;padding:28px 0;border-top:1px solid #e5e7eb;background:#fff}
  .prerender-section h2{margin:0 0 14px;font:600 28px/1.1 "Cormorant Garamond",serif;color:#111827}
  .prerender-section p,.prerender-section li{font:400 16px/1.8 Outfit,sans-serif;color:#4b5563}
  .prerender-section ul{margin:0;padding-left:20px}
  .prerender-library-hero{display:grid;gap:14px;padding-top:24px}
  .prerender-library-hero h1{max-width:860px;margin:0;font:600 clamp(38px,5vw,64px)/1.02 "Cormorant Garamond",serif;color:#111827}
  .prerender-library-stats{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px}
  .prerender-library-stats span{display:inline-flex;align-items:center;min-height:38px;padding:0 14px;border:1px solid #e5e7eb;border-radius:999px;background:#fff;font:600 13px/1 Outfit,sans-serif;color:#374151}
  .prerender-library-layout{display:grid;grid-template-columns:260px minmax(0,1fr);gap:28px;margin-top:34px;align-items:start}
  .prerender-category-nav{position:sticky;top:24px;display:grid;gap:8px;padding:16px;border:1px solid #e5e7eb;border-radius:22px;background:#fff}
  .prerender-category-nav h2,.prerender-results h2{margin:0 0 8px;font:700 11px/1.4 Outfit,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#94a3b8}
  .prerender-category-nav a{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px;padding:0 12px;border-radius:14px;text-decoration:none;font:600 14px/1 Outfit,sans-serif;color:#374151}
  .prerender-category-nav a:hover,.prerender-category-nav a.is-active{background:#111827;color:#fff}
  .prerender-category-nav a span{font:700 11px/1 Outfit,sans-serif;color:inherit;opacity:.7}
  .prerender-results{display:grid;gap:16px}
  .prerender-mockup-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin:0;padding:0;list-style:none}
  .prerender-mockup-list a{display:grid;min-height:104px;align-content:space-between;padding:16px;border:1px solid #e5e7eb;border-radius:18px;background:#fff;text-decoration:none;color:#111827}
  .prerender-mockup-list strong{font:600 15px/1.35 Outfit,sans-serif;color:#111827}
  .prerender-mockup-list span{font:600 11px/1 Outfit,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#94a3b8}
  .prerender-builder-stack{display:grid;gap:32px;margin-top:38px}
  .prerender-builder-section{--builder-accent:#0f172a;display:grid;gap:16px;padding:24px 0 10px;border-top:1px solid rgba(148,163,184,.24)}
  .prerender-builder-section:first-child{padding-top:0;border-top:none}
  .prerender-builder-section.type-hero{--builder-accent:#8f1d2c}
  .prerender-builder-section.type-logos{--builder-accent:#334155}
  .prerender-builder-section.type-pain{--builder-accent:#14532d}
  .prerender-builder-section.type-features{--builder-accent:#1d4ed8}
  .prerender-builder-section.type-testimonials{--builder-accent:#6d28d9}
  .prerender-builder-section.type-scarcity{--builder-accent:#9a3412}
  .prerender-builder-section.type-form{--builder-accent:#0f172a}
  .prerender-builder-section.type-headline{--builder-accent:#b91c1c}
  .prerender-builder-section.type-paragraph{--builder-accent:#2563eb}
  .prerender-builder-section.type-stats{--builder-accent:#047857}
  .prerender-builder-section.type-checklist{--builder-accent:#0f766e}
  .prerender-builder-section.type-faq{--builder-accent:#4338ca}
  .prerender-builder-section.type-cta{--builder-accent:#111827}
  .prerender-builder-copy,.prerender-builder-aux,.prerender-hero-shell,.prerender-logos-shell,.prerender-pain-shell,.prerender-features-shell,.prerender-testimonials-shell,.prerender-scarcity-shell,.prerender-form-shell,.prerender-faq-shell,.prerender-cta-shell,.prerender-legacy-shell{display:grid;gap:18px;align-content:start}
  .prerender-builder-eyebrow,.prerender-editor-kicker,.prerender-solution-kicker{display:inline-flex;align-items:center;gap:10px;width:fit-content;text-transform:uppercase;letter-spacing:.12em;font:700 11px/1.4 Outfit,sans-serif;color:var(--builder-accent)}
  .prerender-builder-eyebrow::before,.prerender-solution-kicker::before{content:"";width:24px;height:1px;background:currentColor}
  .prerender-builder-section h2{margin:0;font:600 clamp(28px,3vw,46px)/1.06 "Cormorant Garamond",serif;color:#111827}
  .prerender-builder-text,.prerender-pain-item p,.prerender-feature-item p,.prerender-testimonial-quote,.prerender-faq p,.prerender-paragraph-point p,.prerender-checklist-item p,.prerender-scarcity-note{margin:0;max-width:900px;font:400 16px/1.85 Outfit,sans-serif;color:#475569}
  .prerender-hero-shell,.prerender-cta-shell{grid-template-columns:minmax(0,1.1fr) minmax(280px,.9fr);gap:22px 28px}
  .prerender-form,.prerender-lead-form{display:grid;gap:14px;align-content:start;padding:18px 0 0;border-top:2px solid color-mix(in srgb,var(--builder-accent) 60%,transparent)}
  .prerender-field-shell{display:grid;gap:8px}
  .prerender-field-shell span,.prerender-logo-wordmark,.prerender-testimonial-item strong,.prerender-countdown-item span,.prerender-stat span{font:700 11px/1.4 Outfit,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748b}
  .prerender-field-shell input{width:100%;min-height:48px;padding:0 0 0 2px;border:none;border-bottom:1px solid rgba(148,163,184,.4);background:linear-gradient(180deg,rgba(248,250,252,.88),rgba(248,250,252,.34));color:#0f172a;outline:none}
  .prerender-field-shell input::placeholder{color:#94a3b8}
  .prerender-hero-points{display:flex;flex-wrap:wrap;gap:10px 16px}
  .prerender-hero-point{display:inline-flex;align-items:center;gap:10px;font:600 13px/1.4 Outfit,sans-serif;color:#1e293b}
  .prerender-hero-point::before{content:"";width:8px;height:8px;background:var(--builder-accent)}
  .prerender-form-actions,.prerender-actions{display:flex;flex-wrap:wrap;gap:12px}
  .prerender-form-submit,.prerender-actions a,.prerender-form-actions a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border:1px solid #111827;text-decoration:none;font:600 14px/1 Outfit,sans-serif;background:transparent;color:#111827}
  .prerender-form-submit,.prerender-actions a.primary{background:#111827;color:#fff}
  .prerender-button-icon{display:inline-flex;margin-right:8px}
  .prerender-button-label{display:inline-block;min-width:1ch}
  .prerender-builder-media{display:grid;gap:10px;align-content:start}
  .prerender-builder-media-pair{display:grid;gap:16px}
  .prerender-builder-media img,.prerender-builder-media-fill{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-top:1px solid color-mix(in srgb,var(--builder-accent) 50%,transparent);border-bottom:1px solid rgba(148,163,184,.24);background:linear-gradient(135deg,rgba(15,23,42,.06),rgba(37,99,235,.08)),repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0 1px,transparent 1px 18px)}
  .prerender-builder-media-fill::before{content:"";display:block;width:100%;height:100%;background:radial-gradient(circle at 24% 24%,rgba(255,255,255,.65),transparent 30%),linear-gradient(135deg,rgba(15,118,110,.24),rgba(37,99,235,.14))}
  .prerender-builder-media figcaption{font:700 11px/1.4 Outfit,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748b}
  .prerender-logos-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:14px 22px;padding-top:8px}
  .prerender-logo-wordmark{display:inline-flex;align-items:center;min-height:48px;padding:0 0 12px;border-bottom:1px solid rgba(148,163,184,.24);font-size:18px;font-weight:700;color:#0f172a}
  .prerender-builder-section.variant-logos-strip .prerender-logos-list{grid-template-columns:repeat(3,minmax(0,1fr))}
  .prerender-pain-body,.prerender-scarcity-body{display:grid;gap:18px 28px}
  .prerender-builder-section.variant-pain-split .prerender-pain-body,.prerender-builder-section.variant-scarcity-banner .prerender-scarcity-body{grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr)}
  .prerender-pain-list,.prerender-scarcity-notes,.prerender-faqs,.prerender-paragraph-points,.prerender-checklist{display:grid;gap:14px}
  .prerender-pain-item,.prerender-faq,.prerender-paragraph-point,.prerender-checklist-item,.prerender-scarcity-note,.prerender-feature-item,.prerender-testimonial-item,.prerender-countdown-item,.prerender-stat{padding-top:14px;border-top:1px solid rgba(148,163,184,.22)}
  .prerender-pain-item,.prerender-paragraph-point,.prerender-checklist-item{display:grid;grid-template-columns:14px minmax(0,1fr);gap:12px;align-items:start}
  .prerender-paragraph-point::before{content:"";width:10px;height:10px;margin-top:8px;background:var(--builder-accent)}
  .prerender-paragraph-points.is-steps .prerender-paragraph-point{grid-template-columns:auto minmax(0,1fr);gap:16px}
  .prerender-paragraph-points.is-steps .prerender-paragraph-point::before{display:none}
  .prerender-builder-section.variant-media-band .prerender-paragraph-points{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px}
  .prerender-paragraph-step-index{min-width:32px;font:600 24px/1 Outfit,sans-serif;letter-spacing:-.04em;color:var(--builder-accent)}
  .prerender-pain-mark,.prerender-checklist-item i{width:10px;height:10px;margin-top:8px;background:var(--builder-accent)}
  .prerender-pain-solution{display:grid;gap:14px;align-content:start;padding-top:6px}
  .prerender-features-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 24px}
  .prerender-feature-item h3,.prerender-testimonial-item strong,.prerender-faq h3{margin:0;color:#0f172a}
  .prerender-feature-item h3{font-size:21px;line-height:1.22}
  .prerender-testimonials-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 28px}
  .prerender-builder-section.variant-testimonials-spotlight .prerender-testimonials-list{grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr)}
  .prerender-testimonial-item{display:grid;gap:12px}
  .prerender-testimonial-quote{position:relative;padding-left:18px;color:#1e293b}
  .prerender-testimonial-quote::before{content:"“";position:absolute;left:0;top:-4px;font-size:32px;line-height:1;color:var(--builder-accent)}
  .prerender-scarcity-countdown,.prerender-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px 18px}
  .prerender-countdown-item,.prerender-stat{display:grid;gap:8px}
  .prerender-countdown-item strong,.prerender-stat strong{font:600 28px/1.05 Outfit,sans-serif;color:#111827}
  .prerender-lead-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 20px}
  .prerender-builder-section.variant-form-compact .prerender-lead-form-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .prerender-faq h3{margin:0;font:600 22px/1.2 "Cormorant Garamond",serif;color:#111827}
  .prerender-builder-section.variant-faq-grid .prerender-faqs,.prerender-builder-section.variant-faq-columns .prerender-faqs{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px}
  .prerender-builder-section.variant-media-band .prerender-legacy-shell{gap:20px}
  .prerender-builder-section.variant-media-band .prerender-legacy-shell .prerender-builder-media{order:-1}
  .prerender-builder-section.variant-media-band .prerender-builder-media img,.prerender-builder-section.variant-media-band .prerender-builder-media-fill{aspect-ratio:16/7}
  .prerender-builder-section.variant-media-band .prerender-legacy-shell .prerender-builder-copy{max-width:900px}
  .prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell{grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr);align-items:start;gap:24px 32px}
  .prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-aux{grid-column:1}
  .prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-media-pair{grid-column:2;grid-row:1/span 2;grid-template-columns:repeat(2,minmax(0,1fr))}
  .prerender-builder-section.variant-media-gallery-dual .prerender-legacy-shell{gap:22px}
  .prerender-builder-section.variant-media-gallery-dual .prerender-legacy-shell .prerender-builder-media-pair{grid-template-columns:repeat(2,minmax(0,1fr))}
  .prerender-builder-section.variant-media-offset-right .prerender-legacy-shell{grid-template-columns:minmax(0,.88fr) minmax(320px,1.12fr);align-items:start;gap:24px 36px}
  .prerender-builder-section.variant-media-offset-left .prerender-legacy-shell{grid-template-columns:minmax(320px,1.12fr) minmax(0,.88fr);align-items:start;gap:24px 36px}
  .prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-aux{padding-top:30px;border-top:2px solid color-mix(in srgb,var(--builder-accent) 56%,transparent)}
  .prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-media{margin-top:34px}
  .prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-aux{grid-column:1}
  .prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-media{grid-column:2;grid-row:1/span 2}
  .prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-media{grid-column:1;grid-row:1/span 2}
  .prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-aux{grid-column:2}
  .prerender-builder-section.align-center:not(.variant-hero-split):not(.variant-media-left):not(.variant-media-right):not(.variant-media-steps-left):not(.variant-media-steps-right):not(.variant-media-offset-left):not(.variant-media-offset-right):not(.variant-media-compare-dual):not(.variant-media-gallery-dual):not(.variant-cta-split) .prerender-builder-copy,.prerender-builder-section.align-center:not(.variant-hero-split):not(.variant-media-left):not(.variant-media-right):not(.variant-media-steps-left):not(.variant-media-steps-right):not(.variant-media-offset-left):not(.variant-media-offset-right):not(.variant-media-compare-dual):not(.variant-media-gallery-dual):not(.variant-cta-split) .prerender-builder-aux,.prerender-builder-section.variant-hero-center .prerender-hero-copy,.prerender-builder-section.variant-cta-banner .prerender-builder-copy{justify-items:center;text-align:center}
  .prerender-builder-section.align-center .prerender-actions,.prerender-builder-section.variant-cta-banner .prerender-actions,.prerender-builder-section.variant-hero-center .prerender-form-actions{justify-content:center}
  .prerender-builder-section.variant-hero-band{padding-top:30px;border-top-width:2px}
  .prerender-builder-section.variant-hero-split .prerender-hero-shell{grid-template-columns:minmax(0,1.06fr) minmax(280px,.94fr);align-items:start}
  .prerender-builder-section.variant-hero-split .prerender-hero-copy,.prerender-builder-section.variant-hero-split .prerender-hero-form{grid-column:1}
  .prerender-builder-section.variant-hero-split .prerender-builder-media{grid-column:2;grid-row:1/span 2}
  .prerender-builder-section.variant-hero-center .prerender-hero-shell,.prerender-builder-section.variant-hero-band .prerender-hero-shell,.prerender-builder-section.variant-cta-banner .prerender-cta-shell{grid-template-columns:1fr}
  .prerender-builder-section.variant-copy-columns .prerender-legacy-shell{grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr);gap:18px 28px}
  .prerender-builder-section.variant-copy-columns .prerender-legacy-shell .prerender-builder-aux{grid-column:2;align-self:start}
  .prerender-builder-section.variant-media-right .prerender-legacy-shell,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell{grid-template-columns:minmax(0,1.06fr) minmax(280px,.94fr);align-items:start}
  .prerender-builder-section.variant-media-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-right .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell .prerender-builder-aux{grid-column:1}
  .prerender-builder-section.variant-media-right .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell .prerender-builder-media{grid-column:2;grid-row:1/span 2}
  .prerender-builder-section.variant-media-left .prerender-legacy-shell,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell{grid-template-columns:minmax(280px,.94fr) minmax(0,1.06fr);align-items:start}
  .prerender-builder-section.variant-media-left .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell .prerender-builder-media{grid-column:1;grid-row:1/span 2}
  .prerender-builder-section.variant-media-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-left .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell .prerender-builder-aux{grid-column:2}
  .prerender-builder-section.variant-stats-split .prerender-legacy-shell,.prerender-builder-section.variant-list-columns .prerender-legacy-shell{grid-template-columns:minmax(0,.78fr) minmax(0,1.22fr);align-items:start}
  .prerender-builder-section.variant-cta-banner{padding:28px 0;border-top-width:2px;border-bottom:2px solid rgba(148,163,184,.24);background:linear-gradient(90deg,rgba(15,23,42,.02),rgba(37,99,235,.05),rgba(15,23,42,.02))}
  .prerender-editor-slot{margin-top:42px}
  .prerender-editor-frame{padding:34px 28px;border-top:1px dashed #cbd5e1;border-bottom:1px dashed #cbd5e1;background:linear-gradient(135deg,rgba(15,23,42,.03),rgba(15,118,110,.04));text-align:center}
  .prerender-editor-frame strong{display:block;margin-top:10px;font:600 32px/1.08 "Cormorant Garamond",serif;color:#111827}
  .prerender-editor-frame p{max-width:760px;margin:12px auto 0;font:400 16px/1.8 Outfit,sans-serif;color:#64748b}
  @media (max-width:900px){.prerender-main{padding:104px 20px 56px}.prerender-hero,.prerender-library-layout{grid-template-columns:1fr}.prerender-category-nav{position:static}.prerender-media img{margin:0;max-width:100%}.prerender-hero-shell,.prerender-cta-shell,.prerender-builder-section.variant-pain-split .prerender-pain-body,.prerender-builder-section.variant-scarcity-banner .prerender-scarcity-body,.prerender-features-list,.prerender-testimonials-list,.prerender-lead-form-grid,.prerender-builder-section.variant-faq-grid .prerender-faqs,.prerender-builder-section.variant-faq-columns .prerender-faqs,.prerender-builder-section.variant-copy-columns .prerender-legacy-shell,.prerender-builder-section.variant-media-right .prerender-legacy-shell,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell,.prerender-builder-section.variant-media-left .prerender-legacy-shell,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell,.prerender-builder-section.variant-media-band .prerender-legacy-shell,.prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell,.prerender-builder-section.variant-media-gallery-dual .prerender-legacy-shell,.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell,.prerender-builder-section.variant-stats-split .prerender-legacy-shell,.prerender-builder-section.variant-list-columns .prerender-legacy-shell,.prerender-builder-section.variant-form-compact .prerender-lead-form-grid,.prerender-builder-section.variant-hero-split .prerender-hero-shell,.prerender-builder-section.variant-media-band .prerender-paragraph-points{grid-template-columns:1fr}.prerender-builder-section.variant-hero-split .prerender-builder-media,.prerender-builder-section.variant-media-band .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-left .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-media-pair,.prerender-builder-section.variant-media-gallery-dual .prerender-legacy-shell .prerender-builder-media-pair,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-media{grid-column:auto;grid-row:auto;order:0}.prerender-builder-section.variant-media-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-right .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-right .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-steps-right .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-left .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-left .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-steps-left .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-media-pair,.prerender-builder-section.variant-media-gallery-dual .prerender-legacy-shell .prerender-builder-media-pair,.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-media{grid-column:auto;grid-row:auto}.prerender-builder-section.variant-media-compare-dual .prerender-legacy-shell .prerender-builder-media-pair,.prerender-builder-section.variant-media-gallery-dual .prerender-legacy-shell .prerender-builder-media-pair{grid-template-columns:1fr}.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-aux,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-copy,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-aux{padding-top:0}.prerender-builder-section.variant-media-offset-right .prerender-legacy-shell .prerender-builder-media,.prerender-builder-section.variant-media-offset-left .prerender-legacy-shell .prerender-builder-media{margin-top:0}.prerender-editor-frame strong{font-size:28px}}
</style>`;

const upsertMetaTag = (html, key, name, content) => {
  const pattern = new RegExp(`<meta\\s+${key}="${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+content="[^"]*"\\s*\\/?>`, 'i');
  const replacement = `<meta ${key}="${name}" content="${escapeAttribute(content)}" />`;
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `  ${replacement}\n</head>`);
};

const upsertLinkTag = (html, rel, href) => {
  const pattern = new RegExp(`<link\\s+rel="${rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+href="[^"]*"\\s*\\/?>`, 'i');
  const replacement = `<link rel="${rel}" href="${escapeAttribute(href)}" />`;
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `  ${replacement}\n</head>`);
};

const replaceTitle = (html, title) =>
  html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

const injectStructuredData = (html, payload) => {
  const script = `<script id="prerender-ld-json" type="application/ld+json">${JSON.stringify(payload)}</script>`;
  return html.replace('</head>', `  ${script}\n</head>`);
};

const injectAppHtml = (html, content) =>
  html.replace('<div id="app"></div>', `<div id="app">${content}</div>`);

const injectStyles = (html) =>
  html.includes('prerender-mockup-styles') ? html : html.replace('</head>', `  ${prerenderStyles}\n</head>`);

const injectCategoryLink = (html) =>
  html.includes('category-shell.css') ? html : html.replace('</head>', `  <link rel="stylesheet" href="/category-shell.css" />\n</head>`);

const applyCommonHead = ({ html, title, description, canonical, image, keywords, type }) => {
  let next = replaceTitle(html, title);
  next = upsertMetaTag(next, 'name', 'description', description);
  next = upsertMetaTag(next, 'name', 'keywords', keywords.join(', '));
  next = upsertMetaTag(next, 'property', 'og:site_name', 'Cloz Design');
  next = upsertMetaTag(next, 'property', 'og:title', title);
  next = upsertMetaTag(next, 'property', 'og:description', description);
  next = upsertMetaTag(next, 'property', 'og:type', type);
  next = upsertMetaTag(next, 'property', 'og:url', canonical);
  next = upsertMetaTag(next, 'name', 'twitter:card', image ? 'summary_large_image' : 'summary');
  next = upsertMetaTag(next, 'name', 'twitter:title', title);
  next = upsertMetaTag(next, 'name', 'twitter:description', description);
  next = upsertLinkTag(next, 'canonical', canonical);

  if (image) {
    next = upsertMetaTag(next, 'property', 'og:image', image);
    next = upsertMetaTag(next, 'name', 'twitter:image', image);
  }

  return next;
};

const renderMockupPage = (mockup) => {
  const seo = seoBySlug.get(mockup.slug) || {};
  const title = seo.suggestedTitle || mockup.seo?.title || mockup.name;
  const description = truncate(seo.suggestedDescription || mockup.seo?.description || mockup.description || '', 160);
  const keywords = seo.suggestedKeywords || mockup.seo?.keywords || mockup.tags || [];
  const tags = seo.suggestedTags || mockup.tags || [];
  const features = seo.visualFeatures || mockup.featureList || [];
  const image = normalizeImage(mockup.thumbnail);
  const canonical = `${siteUrl}/mockups/${mockup.slug}`;
  const topSections = normalizeBuilderSections(mockup.seoBuilder, 'topSections');
  const bottomSections = normalizeBuilderSections(mockup.seoBuilder, 'bottomSections');

  let html = getRouteHtml('/mockups');
  html = injectStyles(html);
  html = applyCommonHead({
    html,
    title,
    description,
    canonical,
    image,
    keywords,
    type: 'product'
  });

  html = injectStructuredData(html, [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: title,
      description,
      image: image ? [image] : [],
      category: mockup.category,
      brand: { '@type': 'Brand', name: 'Cloz Design' },
      url: canonical
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Mockups', item: `${siteUrl}/mockups` },
        { '@type': 'ListItem', position: 3, name: title, item: canonical }
      ]
    }
  ]);

  html = injectAppHtml(
    html,
    renderAppShell({
      title,
      description,
      category: mockup.category,
      image,
      tags,
      features,
      topSections,
      bottomSections
    })
  );

  return html;
};

const renderResourceDetailPage = (mockup) => {
  const seo = seoBySlug.get(mockup.slug) || {};
  const title = seo.suggestedTitle || mockup.seo?.title || mockup.name;
  const description = truncate(seo.suggestedDescription || mockup.seo?.description || mockup.description || '', 160);
  const keywords = seo.suggestedKeywords || mockup.seo?.keywords || mockup.tags || [];
  const tags = seo.suggestedTags || mockup.tags || [];
  const features = mockup.featureList?.length
    ? mockup.featureList
    : [
        mockup.pattern2D?.svg ? 'Downloadable 2D SVG pattern' : '',
        mockup.mdContent ? 'Markdown documentation included' : '',
        mockup.pattern2D?.pieces?.length ? `${mockup.pattern2D.pieces.length} mapped pattern pieces` : '',
        mockup.model3D?.glb || mockup.model3D?.obj ? '3D model reference available' : ''
      ].filter(Boolean);
  const image = normalizeImage(mockup.thumbnail);
  const canonical = `${siteUrl}/resource-detail/${mockup.slug}`;
  const svgUrl = normalizeImage(mockup.pattern2D?.svg || '');
  const mdUrl = normalizeImage(mockup.mdContent || '');

  let html = getRouteHtml('/resource-detail/example', '/resource-detail');
  html = injectStyles(html);
  html = applyCommonHead({
    html,
    title: `${title} | CLO3D Resource Download`,
    description,
    canonical,
    image,
    keywords,
    type: 'product'
  });

  html = injectStructuredData(html, [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: title,
      description,
      image: image ? [image] : [],
      category: mockup.category,
      brand: { '@type': 'Brand', name: 'Cloz Design' },
      url: canonical
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Resources', item: `${siteUrl}/resources` },
        { '@type': 'ListItem', position: 3, name: 'CLO3D Templates', item: `${siteUrl}/resources/clo3d-templates` },
        { '@type': 'ListItem', position: 4, name: title, item: canonical }
      ]
    }
  ]);

  html = injectAppHtml(
    html,
    `
<div class="prerender-shell">
  <main class="prerender-main">
    <nav class="prerender-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Home</a><span>/</span><a href="/resources">Resources</a><span>/</span><a href="/resources/clo3d-templates">CLO3D Templates</a>
    </nav>
    <section class="prerender-hero">
      ${image ? `<div class="prerender-media"><img src="${escapeAttribute(image)}" alt="${escapeAttribute(title)}" /></div>` : ''}
      <div class="prerender-copy">
        <p class="prerender-kicker">CLO3D resource detail</p>
        <h1>${escapeHtml(title)}</h1>
        <p class="prerender-description">${escapeHtml(description)}</p>
        ${tags.length ? `<div class="prerender-tags">${tags.slice(0, 7).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
        <div class="prerender-actions">
          ${svgUrl ? `<a class="primary" href="${escapeAttribute(svgUrl)}" download="${escapeAttribute(mockup.slug)}.svg">Download SVG</a>` : ''}
          ${mdUrl ? `<a href="${escapeAttribute(mdUrl)}" download="${escapeAttribute(mockup.slug)}.md">Download MD</a>` : ''}
        </div>
      </div>
    </section>
    <section class="prerender-section">
      <h2>Highlights</h2>
      <ul>${features.slice(0, 8).map((feature) => `<li>${escapeHtml(feature)}</li>`).join('')}</ul>
    </section>
  </main>
</div>`
  );

  return html;
};

const renderCategoryNavLinks = (activeSlug = '') =>
  [
    `<a href="/mockups"${activeSlug ? '' : ' class="is-active"'}>All Mockups <span>${mockupData.length}</span></a>`,
    ...categories.map((category) => (
      `<a href="/mockups/${escapeAttribute(category.slug)}"${activeSlug === category.slug ? ' class="is-active"' : ''}>${escapeHtml(category.label)} <span>${category.items.length}</span></a>`
    ))
  ].join('');

const renderMockupCards = (items) =>
  items.map((item) => {
    const itemTitle = seoBySlug.get(item.slug)?.suggestedTitle || item.seo?.title || item.name;
    return `
      <li>
        <a href="/mockups/${escapeAttribute(item.slug)}">
          <strong>${escapeHtml(itemTitle)}</strong>
          <span>${escapeHtml(item.category || 'mockup')}</span>
        </a>
      </li>
    `;
  }).join('');

const renderListingPage = () => {
  const title = 'Professional 3D Fashion Mockups | Cloz Design';
  const description = 'Browse feature-focused 3D fashion mockups for apparel branding, garment previews, online design, and ecommerce presentation.';
  const canonical = `${siteUrl}/mockups`;
  const keywords = ['3d fashion mockups', 'clo3d mockups', 'apparel mockups', 'garment design mockups', 'online clothing mockups'];

  let html = getRouteHtml('/mockups');
  html = injectStyles(html);
  html = applyCommonHead({
    html,
    title,
    description,
    canonical,
    image: '',
    keywords,
    type: 'website'
  });

  html = injectStructuredData(html, [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonical,
      mainEntity: {
        '@id': `${canonical}#item-list`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Mockups', item: canonical }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${canonical}#item-list`,
      name: 'Featured mockups',
      numberOfItems: mockupData.length,
      itemListElement: mockupData.slice(0, 20).map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/mockups/${item.slug}`,
        name: seoBySlug.get(item.slug)?.suggestedTitle || item.seo?.title || item.name
      }))
    }
  ]);

  html = injectAppHtml(
    html,
    `
<div class="prerender-shell">
  <main class="prerender-main">
    <section class="prerender-library-hero">
      <p class="prerender-kicker">Mockup library</p>
      <div>
        <h1>${escapeHtml(title)}</h1>
        <p class="prerender-description">${escapeHtml(description)}</p>
      </div>
      <div class="prerender-library-stats" aria-label="Mockup library stats">
        <span>${mockupData.length} Mockups</span>
        <span>${categories.length} Categories</span>
      </div>
    </section>
    <section class="prerender-library-layout" aria-label="Mockup directory">
      <nav class="prerender-category-nav" aria-label="Mockup categories">
        <h2>Categories</h2>
        ${renderCategoryNavLinks()}
      </nav>
      <div class="prerender-results">
        <h2>Featured Mockups</h2>
        <ul class="prerender-mockup-list">
          ${renderMockupCards(mockupData.slice(0, 20))}
        </ul>
      </div>
    </section>
  </main>
</div>`
  );

  return html;
};

const renderStaticHeader = () => `
<nav class="public-header">
  <div class="public-header__inner">
    <div class="public-header__left">
      <a href="/" class="brand"><span class="brand-mark">CZ</span><span class="brand-name">Cloz</span></a>
      <ul class="site-nav">
        <li><a href="/mockups">3D Garment Models</a></li>
        <li><a href="/resources">CLO3D Resources</a></li>
        <li><a href="/fashion-models">Model Avatars</a></li>
        <li><a href="/blog">Blog</a></li>
        <li><a href="/pricing">Pricing</a></li>
      </ul>
    </div>
    <div class="public-header__actions">
      <a href="/auth" class="btn-ghost">Log In</a>
      <a href="/auth?signup=true" class="btn-primary">Start Free</a>
    </div>
  </div>
  <div class="public-header__mobile-nav">
    <a href="/mockups">3D Garment Models</a>
    <a href="/resources">CLO3D Resources</a>
    <a href="/fashion-models">Model Avatars</a>
    <a href="/blog">Blog</a>
    <a href="/pricing">Pricing</a>
  </div>
</nav>`;

const renderStaticHero = (category, content = null) => {
  const title = content?.h1 || category.seoTitle || `${category.label} Mockups`;
  const description = content?.description || category.seoDescription || category.description || '';
  const image = normalizeImage(category.items[0]?.thumbnail || '');
  return `
<section class="seo-hero">
  <div class="seo-hero-inner">
    <div class="seo-copy">
      <nav class="seo-breadcrumb">
        <a href="/">Home</a>
        <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
        <a href="/mockups">Mockups</a>
        <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
        <span>${escapeHtml(category.label)}</span>
      </nav>
      <h1 class="seo-title">${escapeHtml(title)}</h1>
      <p class="seo-description">${escapeHtml(description)}</p>
    </div>
    ${image ? `<div class="seo-media"><img src="${escapeAttribute(image)}" alt="${escapeHtml(title)}" /></div>` : ''}
  </div>
</section>`;
};

const renderStaticSidebar = (activeSlug) => `
<aside class="sidebar" aria-labelledby="mockup-category-heading">
  <nav class="category-nav" aria-label="Mockup categories">
    <h2 id="mockup-category-heading" class="sidebar-title">Categories</h2>
    <ul class="category-list">
      <li class="category-list-item">
        <a href="/mockups" class="category-item${!activeSlug ? ' active' : ''}">
          <div class="category-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M3 7h18M6 12h12M10 17h4" /></svg>
          </div>
          <div class="category-info">
            <span class="category-name">All Mockups</span>
            <span class="category-count">${mockupData.length}</span>
          </div>
        </a>
      </li>
      ${categories.map((cat) => `
      <li class="category-list-item">
        <a href="/mockups/${escapeAttribute(cat.slug)}" class="category-item${activeSlug === cat.slug ? ' active' : ''}">
          <div class="category-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /></svg>
          </div>
          <div class="category-info">
            <span class="category-name">${escapeHtml(cat.label)}</span>
            <span class="category-count">${cat.items.length}</span>
          </div>
        </a>
      </li>
      `).join('')}
    </ul>
  </nav>
</aside>`;

const renderStaticMockupCards = (items) => {
  if (!items.length) return '';
  return `
<ol class="template-grid" aria-label="Mockup results">
  ${items.map((item, index) => {
    const itemTitle = seoBySlug.get(item.slug)?.suggestedTitle || item.seo?.title || item.name;
    const image = normalizeImage(item.thumbnail || '');
    return `
  <li class="template-grid-item">
    <article class="template-card" style="animation-delay:${(index * 0.04).toFixed(2)}s">
      <a href="/mockups/${escapeAttribute(item.slug)}" class="template-card-link">
        <div class="template-preview">
          ${image ? `<img src="${escapeAttribute(image)}" alt="${escapeHtml(itemTitle)} preview" />` : ''}
        </div>
        <div class="template-info">
          <h3 class="template-name">${escapeHtml(itemTitle)}</h3>
          <div class="template-meta">
            <span class="template-category">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7z" /><path d="M3 3h18v18H3z" /></svg>
              ${escapeHtml(item.category || 'mockup')}
            </span>
            <span>3D model</span>
          </div>
        </div>
      </a>
    </article>
  </li>`;
  }).join('')}
</ol>`;
};

const renderStaticFooterSections = () => `
<section class="how-it-works section">
  <div class="section-inner">
    <div class="section-header center">
      <p class="section-eyebrow">How It Works</p>
      <h2>How to create a mockup</h2>
      <p>Choose a model, upload your design, adjust the placement, and download your finished mockup. The generator handles the visual layout, so you can create product images without Photoshop, a studio, or a sample garment.</p>
    </div>
    <div class="steps-grid">
      <div class="step-card"><div class="step-number">01</div><h3>Choose a model</h3><p>Browse model, flat lay, and garment mockup assets across categories.</p></div>
      <div class="step-card"><div class="step-number">02</div><h3>Upload your design</h3><p>Import your artwork, logo, or graphic. The editor places it on the garment automatically.</p></div>
      <div class="step-card"><div class="step-number">03</div><h3>Adjust placement</h3><p>Scale, position, and rotate your design. Change color and background to match your brand.</p></div>
      <div class="step-card"><div class="step-number">04</div><h3>Download</h3><p>Export a high-resolution mockup in PNG or JPG. Ready for Shopify, Etsy, Instagram, or ads.</p></div>
    </div>
  </div>
</section>
<section class="use-cases section">
  <div class="section-inner">
    <div class="section-header center">
      <p class="section-eyebrow">Use Cases</p>
      <h2>Mockups for stores, ads, and design approvals</h2>
      <p>Use your finished mockups for ecommerce listings, Shopify product pages, print-on-demand stores, Instagram posts, ad creatives, lookbooks, and client presentations.</p>
    </div>
    <div class="use-cases-grid">
      <div class="use-case-card"><span class="use-case-tag">Ecommerce</span><h3>Ecommerce product pages</h3><p>Replace flat graphics with realistic product shots that help buyers visualize fit and style.</p></div>
      <div class="use-case-card"><span class="use-case-tag">Marketplace</span><h3>Etsy and Shopify listings</h3><p>Create listing images that meet platform guidelines and increase click-through rates.</p></div>
      <div class="use-case-card"><span class="use-case-tag">Print on demand</span><h3>Print-on-demand stores</h3><p>Generate mockups for each SKU without ordering samples or scheduling photo shoots.</p></div>
      <div class="use-case-card"><span class="use-case-tag">Social</span><h3>Instagram and ad creatives</h3><p>Build lifestyle visuals for organic posts, story ads, and paid campaigns.</p></div>
      <div class="use-case-card"><span class="use-case-tag">Brand</span><h3>Brand launches</h3><p>Preview fits, silhouettes, and fabric drape before cutting production samples.</p></div>
      <div class="use-case-card"><span class="use-case-tag">Client</span><h3>Client design approvals</h3><p>Send realistic previews to clients so they can approve placement, scale, and color.</p></div>
    </div>
  </div>
</section>
<section class="comparison section">
  <div class="section-inner">
    <div class="section-header center">
      <p class="section-eyebrow">Compare</p>
      <h2>Generator vs PSD vs Stock Photo</h2>
    </div>
    <div class="comparison-table">
      <div class="comparison-row comparison-header">
        <div class="comparison-cell">Option</div>
        <div class="comparison-cell">Best For</div>
        <div class="comparison-cell">Limitations</div>
      </div>
      <div class="comparison-row">
        <div class="comparison-cell"><strong>Online generator</strong></div>
        <div class="comparison-cell">Fast ecommerce and social mockups</div>
        <div class="comparison-cell">Needs good model assets and export quality</div>
      </div>
      <div class="comparison-row">
        <div class="comparison-cell"><strong>PSD mockup</strong></div>
        <div class="comparison-cell">Advanced designers using Photoshop</div>
        <div class="comparison-cell">Requires software and editing skills</div>
      </div>
      <div class="comparison-row">
        <div class="comparison-cell"><strong>Stock photo</strong></div>
        <div class="comparison-cell">Inspiration or background imagery</div>
        <div class="comparison-cell">Usually cannot place your own design directly</div>
      </div>
    </div>
  </div>
</section>
<section class="faq-section section">
  <div class="section-inner">
    <div class="section-header center">
      <p class="section-eyebrow">FAQ</p>
      <h2>Common questions about mockups</h2>
    </div>
    <div class="faq-list">
      <details class="faq-item" open><summary><span>What is a garment mockup?</span><span class="faq-icon">+</span></summary><p>A garment mockup is a realistic preview of your design placed on a blank garment, model photo, or flat lay scene. It helps you present apparel designs before production.</p></details>
      <details class="faq-item"><summary><span>Is this mockup generator free?</span><span class="faq-icon">+</span></summary><p>Yes, you can create and preview mockups for free. Some high-resolution exports and premium models may require a subscription.</p></details>
      <details class="faq-item"><summary><span>Do I need Photoshop?</span><span class="faq-icon">+</span></summary><p>No. You can create mockups directly in the browser by uploading a design and choosing a model. No software installation required.</p></details>
      <details class="faq-item"><summary><span>Can I use the mockups for commercial projects?</span><span class="faq-icon">+</span></summary><p>Yes. Mockups generated on Cloz Design can be used for ecommerce product pages, print-on-demand listings, ads, and social media.</p></details>
      <details class="faq-item"><summary><span>Can I change the garment color?</span><span class="faq-icon">+</span></summary><p>Yes. Most models support color adjustments so you can match brand colors or preview neutral and custom options.</p></details>
      <details class="faq-item"><summary><span>What file formats can I download?</span><span class="faq-icon">+</span></summary><p>You can export mockups in PNG and JPG formats. High-resolution exports are available for Pro and Business plans.</p></details>
    </div>
  </div>
</section>
<section class="bottom-cta section">
  <div class="section-inner">
    <div class="bottom-cta-inner">
      <h2>Start with a mockup today</h2>
      <p>Upload your design and preview it on a realistic garment in seconds. No Photoshop required.</p>
      <div class="bottom-cta-actions">
        <a href="/editor" class="action-btn primary">Create a Mockup</a>
        <a href="/mockups" class="action-btn secondary">Browse All Models</a>
      </div>
    </div>
  </div>
</section>`;

const renderCategorySections = (slug) => {
  const content = getCategoryContent(slug);
  if (!content) return '';

  const sections = [];

  // Main Body Copy
  if (content.mainBodyCopy) {
    sections.push(`
<section class="cat-section cat-about">
  <div class="cat-section-inner">
    <div class="cat-section-copy">${content.mainBodyCopy.split('\n\n').map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
  </div>
</section>`);
  }

  // Comparison
  if (content.comparisonCopy) {
    sections.push(`
<section class="cat-section cat-comparison">
  <div class="cat-section-inner">
    <p class="cat-eyebrow">Compare</p>
    <div class="cat-section-copy">${content.comparisonCopy.split('\n\n').map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
  </div>
</section>`);
  }

  // Use Cases
  if (content.useCaseCopy) {
    sections.push(`
<section class="cat-section cat-usecases">
  <div class="cat-section-inner">
    <p class="cat-eyebrow">Use Cases</p>
    <div class="cat-section-copy">${content.useCaseCopy.split('\n\n').map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
  </div>
</section>`);
  }

  // Additional sections
  if (content.additionalSections?.length) {
    for (const section of content.additionalSections) {
      if (section.body) {
        sections.push(`
<section class="cat-section cat-additional">
  <div class="cat-section-inner">
    <p class="cat-eyebrow">${escapeHtml(section.title)}</p>
    <div class="cat-section-copy">${section.body.split('\n\n').map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
  </div>
</section>`);
      }
    }
  }

  // FAQ — rendered as open headings per doc format
  if (content.faqs?.length) {
    const faqItems = content.faqs.map((faq, index) => `
<article class="cat-faq-item">
  <h3 class="cat-faq-q">${escapeHtml(faq.question)}</h3>
  <div class="cat-faq-a">${faq.answer.split('\n\n').map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>
</article>`).join('');
    sections.push(`
<section class="cat-section cat-faq">
  <div class="cat-section-inner">
    <p class="cat-eyebrow">FAQ</p>
    <h2 class="cat-section-title">Frequently asked questions</h2>
    <div class="cat-faq-list">${faqItems}</div>
  </div>
</section>`);
  }

  // Bottom CTA
  sections.push(`
<section class="cat-section cat-cta">
  <div class="cat-section-inner">
    <div class="cat-cta-inner">
      <h2>Start with a mockup today</h2>
      <p>Upload your design and preview it on a realistic garment in seconds. No Photoshop required.</p>
      <div class="cat-cta-actions">
        <a href="/editor" class="action-btn primary">Create a Mockup</a>
        <a href="/mockups" class="action-btn secondary">Browse All Models</a>
      </div>
    </div>
  </div>
</section>`);

  return sections.join('');
};

const renderStaticFooter = () => {
  const year = new Date().getFullYear();
  return `
<footer class="site-footer">
  <div class="footer-nav">
    <div class="footer-nav-inner">
      <div class="footer-brand">
        <span class="footer-brand-mark">CZ</span>
        <span class="footer-brand-name">Cloz Design</span>
        <p class="footer-brand-desc">Online 3D garment models, CLO3D resources, and fashion model avatar workflows.</p>
      </div>
      <div class="footer-links">
        <div class="footer-links-col">
          <h4>Explore</h4>
          <a href="/mockups">3D Garment Models</a>
          <a href="/resources">CLO3D Resources</a>
          <a href="/fashion-models">Model Avatars</a>
          <a href="/blog">Blog</a>
          <a href="/pricing">Pricing</a>
        </div>
        <div class="footer-links-col">
          <h4>Focus</h4>
          <a href="/resources/clo3d-templates">CLO3D Template Library</a>
          <a href="/resources/zprj-downloads">ZPRJ Downloads</a>
          <a href="/fashion-models">Fashion Model Avatars</a>
        </div>
        <div class="footer-links-col">
          <h4>Account</h4>
          <a href="/auth">Sign In</a>
          <a href="/auth?signup=true">Get Started</a>
          <a href="/dashboard">Dashboard</a>
        </div>
      </div>
    </div>
  </div>
  <div class="footer-bottom">
    <div class="footer-bottom-inner">
      <p>© ${year} Cloz Design</p>
      <p class="footer-bottom-tag">Online 3D Clothing Design</p>
    </div>
  </div>
</footer>`;
};

const injectCategoryShell = (html, shellContent) =>
  html.replace(/<div id="app"><\/div>/, shellContent);

const renderCategoryPage = (category) => {
  const seoPlan = getCategorySeoData(category.slug);
  const title = seoPlan?.title || `${category.seoTitle || `${category.label} Mockups for Online Design`} | Cloz Design`;
  const description = truncate(
    seoPlan?.description
      || category.seoDescription
      || category.description
      || `Browse ${category.label.toLowerCase()} mockups for online design, garment visualization, digital sampling, and ecommerce presentation.`,
    160
  );
  const canonical = `${siteUrl}/mockups/${category.slug}`;
  const keywords = seoPlan?.keywords?.length
    ? seoPlan.keywords
    : (category.keywords?.length ? category.keywords : [`${category.label.toLowerCase()} mockup`, '3d fashion mockups', 'clo3d mockups', 'online design mockups']);
  const featuredItems = category.items.slice(0, 20);

  let html = getRouteHtml('/mockups');
  html = injectCategoryLink(html);
  html = applyCommonHead({
    html,
    title,
    description,
    canonical,
    image: normalizeImage(featuredItems[0]?.thumbnail || ''),
    keywords,
    type: 'website'
  });

  html = injectStructuredData(html, [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonical,
      mainEntity: {
        '@id': `${canonical}#item-list`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Mockups', item: `${siteUrl}/mockups` },
        { '@type': 'ListItem', position: 3, name: category.label, item: canonical }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      '@id': `${canonical}#item-list`,
      name: `${category.label} mockups`,
      numberOfItems: category.items.length,
      itemListElement: featuredItems.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteUrl}/mockups/${item.slug}`,
        name: seoBySlug.get(item.slug)?.suggestedTitle || item.seo?.title || item.name
      }))
    }
  ]);

  const content = getCategoryContent(category.slug);
  const shellContent = `
${renderStaticHeader()}
${renderStaticHero(category, content)}
<main class="main-container">
  ${renderStaticSidebar(category.slug)}
  <div class="content-area">
    <div id="app">
      <div class="content-header">
        <div class="search-wrapper">
          <svg class="search-icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
          <input type="text" class="search-input" placeholder="Search mockups..." readonly />
        </div>
        <div class="sort-wrapper">
          <label class="sort-label" for="sort-select">Sort by</label>
          <select id="sort-select" class="sort-select" disabled>
            <option>Featured</option>
          </select>
        </div>
      </div>
      ${renderStaticMockupCards(featuredItems)}
    </div>
  </div>
</main>
${renderCategorySections(category.slug)}
${renderStaticFooter()}`;

  html = injectCategoryShell(html, shellContent);

  return html;
};

const staticPrerenderPages = [
  {
    path: '/pricing',
    title: 'Pricing for Online 3D Fashion Design | Cloz Design',
    description: 'Compare Cloz Design plans for online 3D garment design, mockup access, exports, and team workflows.',
    keywords: ['3d fashion design pricing', 'online garment design tool pricing', 'clo3d mockup access'],
    type: 'website',
    shell: {
      kicker: 'Pricing',
      heading: 'Pricing for online 3D fashion design workflows',
      body: 'Compare plans for mockup access, exports, browser-based editing, and team-ready digital garment workflows.',
      sections: [
        {
          title: 'What pricing covers',
          content: 'Cloz Design pricing covers access to editable mockups, online garment design tools, export workflows, and browser-based collaboration.'
        },
        {
          title: 'Who this page is for',
          content: 'This page helps solo designers, digital fashion teams, and apparel brands compare design capacity, mockup access, and export readiness.'
        }
      ]
    }
  },
  {
    path: '/resources',
    title: 'CLO3D Mockups, ZPRJ Downloads & 3D Garment Resources | Cloz Design',
    description: 'Explore CLO3D mockups, ZPRJ downloads, and 3D garment design resources organized for fashion mockups, digital sampling, and reusable apparel workflows.',
    keywords: ['clo3d mockups', 'zprj download', '3d garment resources', 'fashion design assets', 'clothing mockup resources'],
    type: 'website',
    shell: {
      kicker: 'Resource library',
      heading: 'CLO3D mockups, ZPRJ downloads, and 3D garment design assets',
      body: 'This resource hub targets download intent across mockups, garment assets, ZPRJ workflows, and reusable apparel design references.',
      sections: [
        {
          title: 'Priority resource clusters',
          list: ['CLO3D mockups', 'ZPRJ downloads', '3D garment resources', 'Category-specific mockup pages']
        },
        {
          title: 'Why this page matters',
          content: 'It gives search engines a dedicated directory for resource-driven fashion queries, instead of forcing all intent through the homepage.'
        }
      ]
    }
  },
  {
    path: '/resources/clo3d-templates',
    title: 'CLO3D Mockups for 3D Garment Design and Mockups | Cloz Design',
    description: 'Browse CLO3D mockups for 3D garment design, apparel mockups, digital sampling, and reusable fashion workflows.',
    keywords: ['clo3d mockups', 'clothing mockups for clo3d', 'garment mockups for clo3d', '3d fashion mockups'],
    type: 'website',
    shell: {
      kicker: 'Core category',
      heading: 'CLO3D mockups for 3D garment design workflows',
      body: 'Browse reusable garment mockups for digital sampling, apparel editing, print placement, and browser-based fashion design.',
      sections: [
        {
          title: 'Popular categories',
          list: ['T-shirt mockups', 'Jacket mockups', 'Hoodie mockups', 'Outerwear mockups']
        }
      ]
    }
  },
  {
    path: '/resources/clo3d-templates/t-shirts',
    title: 'T-Shirt CLO3D Mockups for Mockups and Digital Sampling | Cloz Design',
    description: 'Explore t-shirt CLO3D mockups for apparel mockups, print placement, digital sampling, and reusable product-visual workflows.',
    keywords: ['t-shirt clo3d mockup', 't-shirt mockup', 'clo3d t-shirt', 'apparel mockup t-shirt'],
    type: 'website',
    shell: {
      kicker: 'T-shirt category',
      heading: 'T-shirt CLO3D mockups for print placement and sampling',
      body: 'Use these pages to target t-shirt search intent around oversized tees, streetwear basics, chest graphics, and apparel presentation.'
    }
  },
  {
    path: '/resources/clo3d-templates/jackets',
    title: 'Jacket CLO3D Mockups for Outerwear Mockups | Cloz Design',
    description: 'Explore jacket CLO3D mockups for outerwear design, layered apparel previews, and reusable fashion mockup workflows.',
    keywords: ['jacket clo3d mockup', 'outerwear mockup', 'clo3d jacket', 'jacket garment mockup'],
    type: 'website',
    shell: {
      kicker: 'Jacket category',
      heading: 'Jacket CLO3D mockups for outerwear and layered apparel',
      body: 'Target search intent around technical jackets, overshirts, cropped outerwear, and utility-inspired garment visualization.'
    }
  },
  {
    path: '/resources/clo3d-templates/hoodies',
    title: 'Hoodie CLO3D Mockups for Streetwear Mockups | Cloz Design',
    description: 'Explore hoodie CLO3D mockups for streetwear mockups, oversized garments, creator merch, and digital product previews.',
    keywords: ['hoodie clo3d mockup', 'streetwear mockup', 'clo3d hoodie', 'hoodie garment mockup'],
    type: 'website',
    shell: {
      kicker: 'Hoodie category',
      heading: 'Hoodie CLO3D mockups for streetwear and merch concepts',
      body: 'Cover hoodie-related search intent across zip hoodies, oversized hooded garments, utility silhouettes, and creator merch workflows.'
    }
  },
  {
    path: '/resources/zprj-downloads',
    title: 'ZPRJ Downloads for Fashion and 3D Design Workflows | Cloz Design',
    description: 'Explore ZPRJ downloads and workflow-ready resources for sculpting support, digital fashion concepts, and connected garment design pipelines.',
    keywords: ['zprj download', 'zprj files', 'zbrush project resources', 'fashion sculpting workflow'],
    type: 'website',
    shell: {
      kicker: 'Download category',
      heading: 'ZPRJ downloads for fashion and 3D design workflows',
      body: 'Help users understand when they need ZPRJ project files, how those assets fit sculpting workflows, and where they connect back to apparel mockups.'
    }
  },
  {
    path: '/resources/3d-garment-patterns',
    title: '3D Garment Pattern Resources for Digital Fashion Design | Cloz Design',
    description: 'Explore 3D garment pattern resources, apparel structure pages, and reusable mockup content for digital fashion and mockup workflows.',
    keywords: ['3d garment patterns', 'garment pattern resources', 'clothing pattern mockups', 'digital fashion patterns'],
    type: 'website',
    shell: {
      kicker: 'Pattern resource hub',
      heading: '3D garment pattern resources for digital fashion design',
      body: 'Target broader workflow searches around garment patterns, reusable apparel structures, and mockup-ready fashion production assets.'
    }
  },
  {
    path: '/blog',
    title: 'Digital Fashion Tutorials, CLO3D Guides & ZPRJ Articles | Cloz Design',
    description: 'Read digital fashion tutorials, CLO3D beginner guides, ZPRJ workflow articles, and comparison content that connects learning intent with real resources.',
    keywords: ['clo3d tutorial', 'how to use clo3d', 'how to open zprj files', 'digital fashion guide'],
    type: 'website',
    shell: {
      kicker: 'Tutorial hub',
      heading: 'Digital fashion tutorials, CLO3D guides, and ZPRJ workflow articles',
      body: 'The blog captures informational search intent and routes readers into mockups, resources, and product workflows.',
      sections: [
        {
          title: 'Featured articles',
          list: ['How to Use CLO3D for Beginners', 'How to Open ZPRJ Files', 'CLO3D vs ZBrush for Fashion Design']
        }
      ]
    }
  },
  {
    path: '/blog/how-to-use-clo3d-for-beginners',
    title: 'How to Use CLO3D for Beginners: A Practical Guide | Cloz Design',
    description: 'Learn how to use CLO3D for beginner-friendly garment design, mockup-based workflows, and digital fashion exploration.',
    keywords: ['how to use clo3d', 'clo3d tutorial for beginners', 'clo3d basics'],
    type: 'article',
    shell: {
      kicker: 'Beginner guide',
      heading: 'How to use CLO3D for beginners',
      body: 'This guide explains the first garment workflow, core terminology, and how mockups reduce setup time for new CLO3D users.'
    }
  },
  {
    path: '/blog/how-to-open-zprj-files',
    title: 'How to Open ZPRJ Files and Understand the Workflow | Cloz Design',
    description: 'Learn what ZPRJ files are, when they matter, and how they fit larger 3D design and digital fashion workflows.',
    keywords: ['how to open zprj files', 'what is a zprj file', 'zprj workflow'],
    type: 'article',
    shell: {
      kicker: 'Workflow guide',
      heading: 'How to open ZPRJ files and understand the workflow',
      body: 'This article explains what ZPRJ files represent, when they matter, and how they connect to mockups and digital fashion resources.'
    }
  },
  {
    path: '/blog/clo3d-vs-zbrush-for-fashion-design',
    title: 'CLO3D vs ZBrush for Fashion Design: Which Workflow Fits Better? | Cloz Design',
    description: 'Compare CLO3D and ZBrush for fashion design, garment workflows, sculpting needs, and digital presentation use cases.',
    keywords: ['clo3d vs zbrush', 'clo3d vs zbrush for fashion design', 'fashion design software comparison'],
    type: 'article',
    shell: {
      kicker: 'Comparison',
      heading: 'CLO3D vs ZBrush for fashion design',
      body: 'Compare garment-focused design workflows against sculpting-led concept work, and route readers toward the right next resource.'
    }
  }
];

const renderStaticPage = (page) => {
  const canonical = `${siteUrl}${page.path}`;
  let html = getRouteHtml(page.path);
  html = injectStyles(html);
  html = applyCommonHead({
    html,
    title: page.title,
    description: page.description,
    canonical,
    image: '',
    keywords: page.keywords,
    type: page.type === 'article' ? 'article' : 'website'
  });

  html = injectStructuredData(html, {
    '@context': 'https://schema.org',
    '@type': page.type === 'article' ? 'Article' : 'WebPage',
    name: page.title,
    headline: page.title,
    description: page.description,
    url: canonical
  });

  html = injectAppHtml(
    html,
    `
<div class="prerender-shell">
  <main class="prerender-main">
    <section class="prerender-hero">
      <div class="prerender-copy">
        <p class="prerender-kicker">${escapeHtml(page.shell.kicker)}</p>
        <h1>${escapeHtml(page.shell.heading)}</h1>
        <p class="prerender-description">${escapeHtml(page.shell.body)}</p>
      </div>
    </section>
    ${(page.shell.sections || [])
      .map((section) => `
        <section class="prerender-section">
          <h2>${escapeHtml(section.title)}</h2>
          ${section.content ? `<p>${escapeHtml(section.content)}</p>` : ''}
          ${section.list ? `<ul>${section.list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
        </section>
      `)
      .join('')}
  </main>
</div>`
  );

  return html;
};

// Pre-load route HTML templates before any overwriting
getRouteHtml('/mockups');
getRouteHtml('/resource-detail/example', '/resource-detail');
getRouteHtml('/');

for (const category of categories) {
  writeRouteHtml(`/mockups/${category.slug}`, renderCategoryPage(category));
}

for (const mockup of mockupData) {
  const targetDir = path.join(distDir, 'mockups', mockup.slug);
  ensureDir(targetDir);
  fs.writeFileSync(path.join(targetDir, 'index.html'), renderMockupPage(mockup));

  const resourceTargetDir = path.join(distDir, 'resource-detail', mockup.slug);
  ensureDir(resourceTargetDir);
  fs.writeFileSync(path.join(resourceTargetDir, 'index.html'), renderResourceDetailPage(mockup));
}

for (const page of staticPrerenderPages) {
  writeRouteHtml(page.path, renderStaticPage(page));
}

// Write listing page last so it doesn't pollute category/mockup templates
ensureDir(path.join(distDir, 'mockups'));
fs.writeFileSync(path.join(distDir, 'mockups', 'index.html'), renderListingPage());

console.log(`Prerendered ${mockupData.length * 2 + categories.length + 1 + staticPrerenderPages.length} routes into ${distDir}`);

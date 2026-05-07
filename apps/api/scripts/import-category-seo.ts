import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

import { Category } from '../src/models/Category';

type SectionType =
  | 'hero'
  | 'faq'
  | 'cta'
  | 'checklist'
  | 'how-it-works'
  | 'use-cases'
  | 'comparison';

type SeoSection = {
  id: string;
  type: SectionType;
  variant: string;
  eyebrow: string;
  title: string;
  text: string;
  align: 'left' | 'center';
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  secondaryImageUrl: string;
  secondaryImageAlt: string;
  secondaryImageCaption: string;
  items: string[];
  stats: Array<{ label: string; value: string }>;
  faqs: Array<{ question: string; answer: string }>;
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
  editorConfig: Record<string, unknown>;
};

type CategoryPlan = {
  file: string;
  slug: string;
  name: string;
};

type ParsedCategorySeo = {
  file: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  keywords: string[];
  sections: SeoSection[];
};

const ROOT_DIR = path.resolve(__dirname, '../../..');
const API_DIR = path.resolve(__dirname, '..');
const SEO_DIR = path.join(ROOT_DIR, 'seo');

dotenv.config({ path: path.join(API_DIR, '.env') });
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cloz_design';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');

const CATEGORY_PLANS: CategoryPlan[] = [
  { file: 't-shirt-mockup-seo-plan.md', slug: 't-shirts', name: 'T-Shirts' },
  { file: 'shirt-seo-plan.md', slug: 'shirts', name: 'Shirts' },
  { file: 'tops-mockup-seo-plan.md', slug: 'tops', name: 'Tops' },
  { file: 'vests-camis-mockup-seo-plan.md', slug: 'tank-tops', name: 'Tank Tops, Vests & Camis' },
  { file: 'hoodies-sweatshirts-mockup-seo-plan.md', slug: 'hoodies', name: 'Hoodies & Sweatshirts' },
  { file: 'knitwear-mockup-seo-plan.md', slug: 'knitwear', name: 'Knitwear' },
  { file: 'jackets-mockup-seo-plan.md', slug: 'jackets', name: 'Jackets' },
  { file: 'coats-trench-coats-mockup-seo-plan.md', slug: 'coats', name: 'Coats & Trench Coats' },
  { file: 'blazers-mockup-seo-plan.md', slug: 'suit-jackets', name: 'Blazers & Suit Jackets' },
  { file: 'pants-mockup-seo-plan.md', slug: 'pants', name: 'Pants' },
  { file: 'jeans-mockup-seo-plan.md', slug: 'jeans', name: 'Jeans' },
  { file: 'shorts-mockup-seo-plan.md', slug: 'shorts', name: 'Shorts' },
  { file: 'skirts-mockup-seo-plan.md', slug: 'skirts', name: 'Skirts' },
  { file: 'leggings-mockup-seo-plan.md', slug: 'leggings', name: 'Leggings' },
  { file: 'dresses-mockup-seo-plan.md', slug: 'dresses', name: 'Dresses' },
  { file: 'activewear-mockup-seo-plan.md', slug: 'activewear', name: 'Activewear' },
  { file: 'intimates-loungewear-mockup-seo-plan.md', slug: 'intimates-loungewear', name: 'Intimates & Loungewear' },
  { file: 'bags-mockup-seo-plan.md', slug: 'bags', name: 'Bags' },
  { file: 'hats-mockup-seo-plan.md', slug: 'hats', name: 'Hats' },
  { file: 'scarves-gloves-mockup-seo-plan.md', slug: 'scarves-gloves', name: 'Scarves & Gloves' },
  { file: 'belts-mockup-seo-plan.md', slug: 'belts', name: 'Belts' },
  { file: 'jewelry-mockup-seo-plan.md', slug: 'jewelry', name: 'Jewelry' },
  { file: 'shoes-mockup-seo-plan.md', slug: 'shoes', name: 'Shoes' },
  { file: 'sunglasses-mockup-seo-plan.md', slug: 'sunglasses', name: 'Sunglasses' }
];

const decodeMarkdownEntities = (value: string) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const compactWhitespace = (value: string) => value.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

const normalizeHeading = (value: string) =>
  value
    .replace(/^#+\s*/, '')
    .replace(/^\d+\.\s*/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const stripMarkdown = (value: string) =>
  decodeMarkdownEntities(value)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^>\s?/gm, '')
    .trim();

const plainLine = (value: string) =>
  stripMarkdown(value)
    .replace(/^[-*]\s+/, '')
    .replace(/^\d+\.\s+/, '')
    .trim();

const getHeadingBlock = (markdown: string, headingPattern: RegExp, minLevel = 2) => {
  const headingRegex = /^(#{1,6})\s+(.+)$/gm;
  const matches = [...markdown.matchAll(headingRegex)];

  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const level = match[1].length;
    const title = normalizeHeading(match[2]);
    if (level < minLevel || !headingPattern.test(title)) continue;

    const start = (match.index || 0) + match[0].length;
    const next = matches.slice(index + 1).find((candidate) => candidate[1].length <= level);
    const end = next?.index ?? markdown.length;
    return markdown.slice(start, end).trim();
  }

  return '';
};

const getSubheadingBlock = (markdown: string, headingPattern: RegExp) =>
  getHeadingBlock(markdown, headingPattern, 3);

const firstCodeBlock = (value: string) => {
  const match = value.match(/```(?:text|json)?\s*\n([\s\S]*?)```/i);
  return compactWhitespace(match?.[1] || '');
};

const textFromSubheading = (markdown: string, headingPattern: RegExp) => {
  const block = getSubheadingBlock(markdown, headingPattern);
  const code = firstCodeBlock(block);
  if (code) return code;

  const lines = block
    .split(/\r?\n/)
    .map((line) => plainLine(line))
    .filter(Boolean)
    .filter((line) => !line.startsWith('|') && !line.startsWith('```'));

  return compactWhitespace(lines.join('\n'));
};

const extractBullets = (value: string) =>
  value
    .split(/\r?\n/)
    .filter((line) => /^\s*[-*]\s+/.test(line))
    .map((line) => plainLine(line))
    .filter(Boolean);

const extractNumberedItems = (value: string) =>
  value
    .split(/\r?\n/)
    .filter((line) => /^\s*\d+\.\s+/.test(line))
    .map((line) => plainLine(line))
    .filter(Boolean);

const extractKeywords = (markdown: string) => {
  const keywordBlock = getHeadingBlock(markdown, /keyword strategy/i, 2);
  const keywords = extractBullets(keywordBlock)
    .map((keyword) => keyword.replace(/^`|`$/g, '').trim())
    .filter((keyword) => keyword.length > 1 && keyword.length < 80);

  return [...new Set(keywords)].slice(0, 40);
};

const extractMetadata = (markdown: string, plan: CategoryPlan) => {
  const metadataBlock = getHeadingBlock(markdown, /main page seo metadata/i, 2);
  const title = textFromSubheading(metadataBlock, /^title$/i) || `${plan.name} Mockup Generator`;
  const description =
    textFromSubheading(metadataBlock, /meta description/i)
    || textFromSubheading(markdown, /main body copy/i)
    || `Create ${plan.name.toLowerCase()} mockups online for ecommerce, product visuals, and fashion design workflows.`;
  const h1 = textFromSubheading(metadataBlock, /^h1$/i) || title.replace(/\s*\|.*$/, '').trim();

  return {
    title,
    description,
    h1
  };
};

const splitHeroCopy = (heroCopy: string, fallbackTitle: string, fallbackDescription: string) => {
  const lines = heroCopy.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const title = lines[0] || fallbackTitle;
  const bodyLines = lines[0] && normalizeHeading(lines[0]) === normalizeHeading(fallbackTitle)
    ? lines.slice(1)
    : lines.slice(title === lines[0] ? 1 : 0);
  const text = compactWhitespace(bodyLines.join('\n')) || fallbackDescription;
  return { title, text };
};

const extractComparisonRows = (markdown: string) => {
  const block = getSubheadingBlock(markdown, /generator vs|comparison/i);
  const rows = block
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('|') && !/^\|\s*-/.test(line) && !/^\|\s*Option\s*\|/i.test(line));

  return rows.map((row) => {
    const columns = row.split('|').slice(1, -1).map((column) => stripMarkdown(column).trim());
    return {
      label: columns[0] || '',
      value: [columns[1], columns[2]].filter(Boolean).join('\n')
    };
  }).filter((row) => row.label && row.value);
};

const extractFaqs = (markdown: string) => {
  const faqBlock = getHeadingBlock(markdown, /faq copy/i, 2);
  if (!faqBlock) return [];

  const headingRegex = /^###\s+(.+)$/gm;
  const matches = [...faqBlock.matchAll(headingRegex)];
  const faqs: Array<{ question: string; answer: string }> = [];

  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const start = (match.index || 0) + match[0].length;
    const end = matches[index + 1]?.index ?? faqBlock.length;
    const question = stripMarkdown(match[1]).trim();
    const answer = compactWhitespace(
      faqBlock
        .slice(start, end)
        .split(/\r?\n/)
        .map((line) => plainLine(line))
        .filter(Boolean)
        .join(' ')
    );

    if (question && answer) {
      faqs.push({ question, answer });
    }
  }

  return faqs.slice(0, 8);
};

const sectionDefaults = (id: string, type: SectionType, variant: string): SeoSection => ({
  id,
  type,
  variant,
  eyebrow: '',
  title: '',
  text: '',
  align: 'left',
  imageUrl: '',
  imageAlt: '',
  imageCaption: '',
  secondaryImageUrl: '',
  secondaryImageAlt: '',
  secondaryImageCaption: '',
  items: [],
  stats: [],
  faqs: [],
  primaryLabel: '',
  primaryUrl: '',
  secondaryLabel: '',
  secondaryUrl: '',
  editorConfig: {}
});

const createSections = (markdown: string, parsed: Omit<ParsedCategorySeo, 'sections'>) => {
  const pageStructureBlock = getHeadingBlock(markdown, /recommended page structure/i, 2);
  const heroCopy = textFromSubheading(markdown, /hero copy/i);
  const hero = splitHeroCopy(heroCopy, parsed.h1, parsed.description);
  const primaryCta = textFromSubheading(markdown, /primary cta/i) || `Create a ${parsed.name} Mockup`;
  const secondaryCta = textFromSubheading(markdown, /secondary cta/i) || `Browse ${parsed.name} Templates`;
  const templateGalleryBlock = getSubheadingBlock(pageStructureBlock, /template gallery|shirt type gallery/i);
  const templateGalleryIntro = textFromSubheading(markdown, /template gallery intro|shirt type gallery intro/i);
  const filters = extractBullets(templateGalleryBlock).slice(0, 12);
  const howItWorksBlock = getSubheadingBlock(pageStructureBlock, /how it works/i);
  const howItWorksCopy = textFromSubheading(markdown, /how it works copy/i);
  const steps = extractNumberedItems(howItWorksBlock).slice(0, 4);
  const useCasesBlock = getSubheadingBlock(pageStructureBlock, /use cases|ecommerce|catalog/i);
  const useCaseCopy = textFromSubheading(markdown, /use-case copy/i);
  const useCases = extractBullets(useCasesBlock).slice(0, 6);
  const comparisonRows = extractComparisonRows(pageStructureBlock);
  const longTailBlock = getSubheadingBlock(pageStructureBlock, /long-tail/i);
  const longTailItems = extractBullets(longTailBlock)
    .filter((item) => !/one descriptive paragraph|template cards|dedicated|link to/i.test(item))
    .slice(0, 8);
  const faqs = extractFaqs(markdown);

  const sections: SeoSection[] = [];

  sections.push({
    ...sectionDefaults(`${parsed.slug}-hero`, 'hero', 'hero-left'),
    eyebrow: 'Online mockup generator',
    title: hero.title,
    text: hero.text,
    items: ['No Photoshop required', 'Browser-based editing workflow', 'High-resolution ecommerce visuals'],
    primaryLabel: primaryCta,
    primaryUrl: '/editor',
    secondaryLabel: secondaryCta,
    secondaryUrl: `/mockups/${parsed.slug}`
  });

  if (filters.length || templateGalleryIntro) {
    sections.push({
      ...sectionDefaults(`${parsed.slug}-gallery`, 'checklist', 'list-plain'),
      eyebrow: 'Template gallery',
      title: `Browse ${parsed.name} Mockup Templates`,
      text: templateGalleryIntro || `Start with the ${parsed.name.toLowerCase()} mockup style that matches your brand, product page, or campaign.`,
      items: filters
    });
  }

  if (steps.length) {
    sections.push({
      ...sectionDefaults(`${parsed.slug}-how-it-works`, 'how-it-works', 'steps-grid'),
      eyebrow: 'How it works',
      title: `How to Create ${parsed.name} Mockups`,
      text: howItWorksCopy || `Create ${parsed.name.toLowerCase()} mockups in a simple browser workflow.`,
      stats: steps.map((step, index) => ({
        label: `Step ${index + 1}`,
        value: step
      }))
    });
  }

  if (useCases.length || useCaseCopy) {
    sections.push({
      ...sectionDefaults(`${parsed.slug}-use-cases`, 'use-cases', 'cases-grid'),
      eyebrow: 'Use cases',
      title: `${parsed.name} Mockups for Stores, Campaigns, and Approvals`,
      text: useCaseCopy || `Use ${parsed.name.toLowerCase()} mockups across ecommerce, social, print-on-demand, and client review workflows.`,
      stats: (useCases.length ? useCases : ['Ecommerce product pages', 'Social media creatives', 'Client design approvals']).map((useCase) => ({
        label: useCase,
        value: `Create ${parsed.name.toLowerCase()} visuals for ${useCase.toLowerCase()}.`
      }))
    });
  }

  if (comparisonRows.length) {
    sections.push({
      ...sectionDefaults(`${parsed.slug}-comparison`, 'comparison', 'compare-table'),
      eyebrow: 'Comparison',
      title: 'Online Generator vs PSD, AI, Stock Photo, or Photoshoot',
      text: `Choose the workflow that matches your ${parsed.name.toLowerCase()} mockup production needs.`,
      stats: comparisonRows
    });
  }

  if (longTailItems.length) {
    sections.push({
      ...sectionDefaults(`${parsed.slug}-long-tail`, 'checklist', 'list-plain'),
      eyebrow: 'Popular searches',
      title: `Popular ${parsed.name} Mockup Types`,
      text: `Use focused ${parsed.name.toLowerCase()} mockup groups to match specific buyer intent without keyword-stuffed copy.`,
      items: longTailItems
    });
  }

  if (faqs.length) {
    sections.push({
      ...sectionDefaults(`${parsed.slug}-faq`, 'faq', 'faq-list'),
      eyebrow: 'FAQ',
      title: `${parsed.name} Mockup FAQ`,
      text: `Answers to common ${parsed.name.toLowerCase()} mockup workflow and usage questions.`,
      faqs
    });
  }

  sections.push({
    ...sectionDefaults(`${parsed.slug}-cta`, 'cta', 'cta-band'),
    eyebrow: 'Start creating',
    title: `Create ${parsed.name} Mockups Online`,
    text: parsed.description,
    align: 'center',
    primaryLabel: primaryCta,
    primaryUrl: '/editor',
    secondaryLabel: secondaryCta,
    secondaryUrl: `/mockups/${parsed.slug}`
  });

  return sections;
};

const parseCategoryPlan = (plan: CategoryPlan): ParsedCategorySeo => {
  const filePath = path.join(SEO_DIR, plan.file);
  if (!fs.existsSync(filePath)) {
    throw new Error(`SEO document not found: ${filePath}`);
  }

  const markdown = fs.readFileSync(filePath, 'utf8');
  const metadata = extractMetadata(markdown, plan);
  const keywords = extractKeywords(markdown);
  const parsedWithoutSections = {
    file: plan.file,
    slug: plan.slug,
    name: plan.name,
    ...metadata,
    keywords
  };

  return {
    ...parsedWithoutSections,
    sections: createSections(markdown, parsedWithoutSections)
  };
};

const printDryRun = (entries: ParsedCategorySeo[]) => {
  console.log(JSON.stringify({
    dryRun: true,
    totalCategories: entries.length,
    categories: entries.map((entry) => ({
      slug: entry.slug,
      name: entry.name,
      source: entry.file,
      title: entry.title,
      keywords: entry.keywords.slice(0, 8),
      sectionCount: entry.sections.length,
      sectionTypes: entry.sections.map((section) => section.type)
    }))
  }, null, 2));
};

const importCategories = async (entries: ParsedCategorySeo[]) => {
  await mongoose.connect(MONGODB_URI);

  const maxSortOrderCategory = await Category.findOne().sort({ sortOrder: -1 }).select('sortOrder');
  let nextSortOrder = Number(maxSortOrderCategory?.sortOrder || 0) + 1;
  let created = 0;
  let updated = 0;

  for (const entry of entries) {
    const existing = await Category.findOne({ slug: entry.slug });
    const now = new Date();
    const seoBuilder = {
      version: Number(existing?.seoBuilder?.version || 0) + 1,
      status: 'published' as const,
      publishedAt: now,
      lastBuildStatus: 'success' as const,
      lastBuildAt: now,
      lastBuildMessage: `Imported from seo/${entry.file}`,
      topSections: entry.sections,
      bottomSections: entry.sections
    };

    if (existing) {
      existing.set({
        name: entry.name,
        description: entry.description,
        seo: {
          title: entry.title,
          description: entry.description,
          image: existing.seo?.image || existing.thumbnail || '',
          keywords: entry.keywords
        },
        seoBuilder,
        isActive: true
      });
      await existing.save();
      updated += 1;
      continue;
    }

    await Category.create({
      name: entry.name,
      slug: entry.slug,
      description: entry.description,
      icon: '',
      thumbnail: '',
      seo: {
        title: entry.title,
        description: entry.description,
        image: '',
        keywords: entry.keywords
      },
      seoBuilder,
      sortOrder: nextSortOrder,
      isActive: true
    });
    nextSortOrder += 1;
    created += 1;
  }

  console.log(JSON.stringify({
    dryRun: false,
    created,
    updated,
    totalCategories: entries.length,
    slugs: entries.map((entry) => entry.slug)
  }, null, 2));
};

const run = async () => {
  const entries = CATEGORY_PLANS.map(parseCategoryPlan);
  const missingKeywords = entries.filter((entry) => entry.keywords.length === 0).map((entry) => entry.file);
  const missingSections = entries.filter((entry) => entry.sections.length < 4).map((entry) => entry.file);

  if (missingKeywords.length || missingSections.length) {
    console.warn(JSON.stringify({ missingKeywords, missingSections }, null, 2));
  }

  if (dryRun) {
    printDryRun(entries);
    return;
  }

  await importCategories(entries);
};

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

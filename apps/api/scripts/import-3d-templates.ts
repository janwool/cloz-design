import 'dotenv/config';

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

import { Category } from '../src/models/Category';
import { Template } from '../src/models/Template';

type CategoryConfig = {
  label: string;
  slug: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
};

const ROOT_DIR = process.env.TEMPLATE_IMPORT_SOURCE_DIR || path.join(process.env.HOME || '', '3D模型');
const MONGODB_URI = process.env.MONGODB_URI || '';
const AWS_REGION = process.env.AWS_REGION || '';
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || '';
const AWS_S3_ENDPOINT = process.env.AWS_S3_ENDPOINT || '';
const AWS_S3_PUBLIC_BASE_URL = process.env.AWS_S3_PUBLIC_BASE_URL || '';
const S3_PREFIX = (process.env.TEMPLATE_IMPORT_S3_PREFIX || 'templates').replace(/^\/+|\/+$/g, '');
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

const CATEGORY_CONFIGS: Array<{ match: string; config: CategoryConfig }> = [
  {
    match: '包',
    config: {
      label: 'Bags',
      slug: 'bags',
      description: 'Online design templates and downloadable bag mockup resources for branding, ecommerce, and accessory customization.',
      seoTitle: 'Bag Mockup Templates for Online Design',
      seoDescription: 'Explore bag mockup templates built for online design, custom branding, and downloadable accessory resources.',
      keywords: ['bag mockup', 'bag template', 'online design', 'downloadable resource', 'accessory mockup']
    }
  },
  {
    match: '连衣裙',
    config: {
      label: 'Dresses',
      slug: 'dresses',
      description: 'Online design templates and downloadable dress mockups for womenswear concepts, digital sampling, and fashion presentation.',
      seoTitle: 'Dress Mockup Templates for Online Design',
      seoDescription: 'Browse dress mockup templates optimized for online design, fashion previews, and downloadable womenswear resources.',
      keywords: ['dress mockup', 'dress template', 'online fashion design', 'downloadable resource', 'womenswear']
    }
  },
  {
    match: '裤子',
    config: {
      label: 'Pants',
      slug: 'pants',
      description: 'Online design templates and downloadable pants mockups for sportswear, joggers, and garment customization workflows.',
      seoTitle: 'Pants Mockup Templates for Online Design',
      seoDescription: 'Discover pants mockup templates for online design, apparel previews, and downloadable garment resources.',
      keywords: ['pants mockup', 'pants template', 'online apparel design', 'downloadable resource', 'jogger mockup']
    }
  },
  {
    match: 'Tshirt',
    config: {
      label: 'T-Shirts',
      slug: 't-shirts',
      description: 'Online design templates and downloadable t-shirt mockups for print placement, branding previews, and ecommerce visuals.',
      seoTitle: 'T-Shirt Mockup Templates for Online Design',
      seoDescription: 'Browse t-shirt mockup templates built for online design, custom graphics, and downloadable apparel resources.',
      keywords: ['t-shirt mockup', 't-shirt template', 'online design', 'print placement', 'downloadable resource']
    }
  },
  {
    match: '卫衣',
    config: {
      label: 'Hoodies',
      slug: 'hoodies',
      description: 'Online design templates and downloadable hoodie mockups for streetwear customization, branding, and fashion presentations.',
      seoTitle: 'Hoodie Mockup Templates for Online Design',
      seoDescription: 'Explore hoodie mockup templates for online design, editable fashion previews, and downloadable apparel resources.',
      keywords: ['hoodie mockup', 'hoodie template', 'streetwear', 'online design', 'downloadable resource']
    }
  },
  {
    match: '风衣',
    config: {
      label: 'Trench Coats',
      slug: 'trench-coats',
      description: 'Online design templates and downloadable trench coat mockups for outerwear concepts, lookbooks, and premium presentations.',
      seoTitle: 'Trench Coat Mockup Templates for Online Design',
      seoDescription: 'Browse trench coat mockup templates for online design, outerwear concepts, and downloadable fashion resources.',
      keywords: ['trench coat mockup', 'outerwear template', 'online design', 'fashion resource', 'downloadable resource']
    }
  },
  {
    match: '大衣',
    config: {
      label: 'Coats',
      slug: 'coats',
      description: 'Online design templates and downloadable coat mockups for seasonal collections, outerwear development, and visual presentations.',
      seoTitle: 'Coat Mockup Templates for Online Design',
      seoDescription: 'Explore coat mockup templates for online design, outerwear concepts, and downloadable fashion assets.',
      keywords: ['coat mockup', 'coat template', 'outerwear', 'online design', 'downloadable resource']
    }
  },
  {
    match: '夹克',
    config: {
      label: 'Jackets',
      slug: 'jackets',
      description: 'Online design templates and downloadable jacket mockups for menswear, utility styles, and brand-ready presentations.',
      seoTitle: 'Jacket Mockup Templates for Online Design',
      seoDescription: 'Browse jacket mockup templates built for online design, apparel customization, and downloadable fashion resources.',
      keywords: ['jacket mockup', 'jacket template', 'menswear', 'online design', 'downloadable resource']
    }
  },
  {
    match: '皮衣',
    config: {
      label: 'Leather Jackets',
      slug: 'leather-jackets',
      description: 'Online design templates and downloadable leather jacket mockups for premium fashion concepts and customization workflows.',
      seoTitle: 'Leather Jacket Mockup Templates for Online Design',
      seoDescription: 'Discover leather jacket mockup templates for online design, premium outerwear presentations, and downloadable resources.',
      keywords: ['leather jacket mockup', 'biker jacket', 'online design', 'fashion resource', 'downloadable resource']
    }
  },
  {
    match: '西服',
    config: {
      label: 'Suit Jackets',
      slug: 'suit-jackets',
      description: 'Online design templates and downloadable suit jacket mockups for formalwear concepts, branding, and premium presentations.',
      seoTitle: 'Suit Jacket Mockup Templates for Online Design',
      seoDescription: 'Browse suit jacket mockup templates for online design, menswear styling, and downloadable formalwear resources.',
      keywords: ['suit jacket mockup', 'blazer template', 'formalwear', 'online design', 'downloadable resource']
    }
  },
  {
    match: '衬衣',
    config: {
      label: 'Shirts',
      slug: 'shirts',
      description: 'Online design templates and downloadable shirt mockups for catalog design, branding previews, and apparel customization.',
      seoTitle: 'Shirt Mockup Templates for Online Design',
      seoDescription: 'Explore shirt mockup templates for online design, editable apparel previews, and downloadable shirt resources.',
      keywords: ['shirt mockup', 'shirt template', 'button-up mockup', 'online design', 'downloadable resource']
    }
  },
  {
    match: '称衣',
    config: {
      label: 'Shirts',
      slug: 'shirts',
      description: 'Online design templates and downloadable shirt mockups for catalog design, branding previews, and apparel customization.',
      seoTitle: 'Shirt Mockup Templates for Online Design',
      seoDescription: 'Explore shirt mockup templates for online design, editable apparel previews, and downloadable shirt resources.',
      keywords: ['shirt mockup', 'shirt template', 'button-up mockup', 'online design', 'downloadable resource']
    }
  },
  {
    match: '背心',
    config: {
      label: 'Tank Tops',
      slug: 'tank-tops',
      description: 'Online design templates and downloadable tank top mockups for sportswear concepts, activewear branding, and quick customization.',
      seoTitle: 'Tank Top Mockup Templates for Online Design',
      seoDescription: 'Browse tank top mockup templates built for online design, activewear styling, and downloadable apparel resources.',
      keywords: ['tank top mockup', 'sportswear template', 'online design', 'activewear', 'downloadable resource']
    }
  },
  {
    match: '外套',
    config: {
      label: 'Outerwear',
      slug: 'outerwear',
      description: 'Online design templates and downloadable outerwear mockups for layered fashion concepts, product pages, and brand presentation.',
      seoTitle: 'Outerwear Mockup Templates for Online Design',
      seoDescription: 'Explore outerwear mockup templates for online design, layered apparel customization, and downloadable resources.',
      keywords: ['outerwear mockup', 'outerwear template', 'online design', 'fashion resource', 'downloadable resource']
    }
  },
  {
    match: '外衣',
    config: {
      label: 'Outerwear',
      slug: 'outerwear',
      description: 'Online design templates and downloadable outerwear mockups for layered fashion concepts, product pages, and brand presentation.',
      seoTitle: 'Outerwear Mockup Templates for Online Design',
      seoDescription: 'Explore outerwear mockup templates for online design, layered apparel customization, and downloadable resources.',
      keywords: ['outerwear mockup', 'outerwear template', 'online design', 'fashion resource', 'downloadable resource']
    }
  },
  {
    match: '布衣',
    config: {
      label: 'Tops',
      slug: 'tops',
      description: 'Online design templates and downloadable top mockups for apparel branding, digital sampling, and product presentation.',
      seoTitle: 'Top Mockup Templates for Online Design',
      seoDescription: 'Browse top mockup templates optimized for online design, editable apparel visuals, and downloadable resources.',
      keywords: ['top mockup', 'top template', 'online design', 'apparel resource', 'downloadable resource']
    }
  },
  {
    match: 'Jeff Men',
    config: {
      label: 'Jackets',
      slug: 'jackets',
      description: 'Online design templates and downloadable jacket mockups for menswear, utility styles, and brand-ready presentations.',
      seoTitle: 'Jacket Mockup Templates for Online Design',
      seoDescription: 'Browse jacket mockup templates built for online design, apparel customization, and downloadable fashion resources.',
      keywords: ['jacket mockup', 'jacket template', 'menswear', 'online design', 'downloadable resource']
    }
  }
];

const FALLBACK_CATEGORY: CategoryConfig = {
  label: 'Apparel',
  slug: 'apparel',
  description: 'Online design templates and downloadable apparel resources for fashion mockups, customization, and product presentation.',
  seoTitle: 'Apparel Templates for Online Design',
  seoDescription: 'Explore apparel templates for online design, customization, and downloadable fashion resources.',
  keywords: ['apparel mockup', 'online design', 'fashion template', 'downloadable resource']
};

type ImportedTemplate = {
  folderName: string;
  templateName: string;
  slug: string;
  category: CategoryConfig;
  thumbnailUrl: string;
  glbUrl: string;
  svgUrl: string;
  projectUrl: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  description: string;
  patternWidth: number;
  patternHeight: number;
};

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');

const ensureEnv = () => {
  const missing: string[] = [];
  if (!dryRun && !MONGODB_URI) missing.push('MONGODB_URI');
  if (!dryRun && !AWS_REGION) missing.push('AWS_REGION');
  if (!dryRun && !AWS_S3_BUCKET) missing.push('AWS_S3_BUCKET');
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};

const getCategoryConfig = (folderName: string): CategoryConfig => {
  const match = CATEGORY_CONFIGS.find((item) => folderName.toLowerCase().includes(item.match.toLowerCase()));
  return match?.config || FALLBACK_CATEGORY;
};

const sanitizeSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

const buildPublicUrl = (key: string) => {
  if (!AWS_S3_BUCKET || !AWS_REGION) {
    return `dry-run://${key}`;
  }
  if (AWS_S3_PUBLIC_BASE_URL) {
    return `${AWS_S3_PUBLIC_BASE_URL.replace(/\/$/, '')}/${key}`;
  }
  if (AWS_S3_ENDPOINT) {
    return `${AWS_S3_ENDPOINT.replace(/\/$/, '')}/${AWS_S3_BUCKET}/${key}`;
  }
  return `https://${AWS_S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${key}`;
};

const getContentType = (filename: string) => {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.glb') return 'model/gltf-binary';
  if (ext === '.zprj') return 'application/octet-stream';
  return 'application/octet-stream';
};

const s3Client = () =>
  new S3Client({
    region: AWS_REGION,
    ...(AWS_S3_ENDPOINT ? { endpoint: AWS_S3_ENDPOINT, forcePathStyle: true } : {})
  });

const uploadFile = async (client: S3Client, localPath: string, key: string) => {
  await client.send(
    new PutObjectCommand({
      Bucket: AWS_S3_BUCKET,
      Key: key,
      Body: fs.createReadStream(localPath),
      ContentType: getContentType(localPath),
      CacheControl: path.extname(localPath).toLowerCase() === '.zprj' ? 'no-cache' : 'public, max-age=31536000, immutable'
    })
  );

  return buildPublicUrl(key);
};

const parseSeoTxt = (filePath: string) => {
  const lines = fs.readFileSync(filePath, 'utf-8').split(/\r?\n/);
  const map = new Map<string, string>();
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    map.set(line.slice(0, idx).trim(), line.slice(idx + 1).trim());
  }
  return {
    title: map.get('SEO Title') || '',
    description: map.get('SEO Description') || '',
    keywords: (map.get('SEO Keywords') || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
    intro: map.get('Intro') || '',
    summary: map.get('Content Summary') || '',
    useCases: map.get('Use Cases') || '',
    assetFeatures: map.get('Asset Features') || ''
  };
};

const parseSvgSize = (filePath: string) => {
  const content = fs.readFileSync(filePath, 'utf-8');
  const viewBox = content.match(/viewBox="0 0 ([0-9.]+) ([0-9.]+)"/);
  if (viewBox) {
    return { width: Number(viewBox[1]), height: Number(viewBox[2]) };
  }
  const width = content.match(/width="([0-9.]+)"/);
  const height = content.match(/height="([0-9.]+)"/);
  return {
    width: Number(width?.[1] || 1024),
    height: Number(height?.[1] || 1024)
  };
};

const buildFeatureList = (categoryLabel: string) => [
  `Optimized for ${categoryLabel.toLowerCase()} online design workflows`,
  'Includes downloadable GLB, SVG, and project source resources',
  'Supports product mockups, branding previews, and template-based customization'
];

const buildSpecifications = (patternWidth: number, patternHeight: number) => [
  { label: '3D Model Format', value: 'GLB' },
  { label: 'Canvas Format', value: 'SVG' },
  { label: 'Project Source', value: 'ZPRJ' },
  { label: 'Preview Format', value: 'PNG' },
  { label: 'Pattern Canvas Size', value: `${patternWidth} x ${patternHeight}` }
];

const buildTemplateName = (category: CategoryConfig, index: number) => {
  const base = category.label.endsWith('s') ? category.label.slice(0, -1) : category.label;
  return `${base} Mockup ${String(index).padStart(2, '0')}`;
};

const scanTemplates = () => {
  const folders = fs
    .readdirSync(ROOT_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'));

  const categoryCounters = new Map<string, number>();
  const records: Array<{
    dir: string;
    folderName: string;
    category: CategoryConfig;
    templateName: string;
    slug: string;
    files: { preview: string; glb: string; svg: string; project: string; seo?: string };
    seo: ReturnType<typeof parseSeoTxt> | null;
    patternWidth: number;
    patternHeight: number;
  }> = [];

  for (const folderName of folders) {
    const dir = path.join(ROOT_DIR, folderName);
    const files = {
      preview: path.join(dir, 'preview.png'),
      glb: path.join(dir, 'model.glb'),
      svg: path.join(dir, 'pattern.svg'),
      project: path.join(dir, 'project.zprj'),
      seo: path.join(dir, 'SEO.txt')
    };

    if (![files.preview, files.glb, files.svg, files.project].every((filePath) => fs.existsSync(filePath))) {
      console.warn(`Skipping ${folderName}: missing required files`);
      continue;
    }

    const category = getCategoryConfig(folderName);
    const nextIndex = (categoryCounters.get(category.slug) || 0) + 1;
    categoryCounters.set(category.slug, nextIndex);

    const templateName = buildTemplateName(category, nextIndex);
    const slug = sanitizeSlug(templateName);
    const { width, height } = parseSvgSize(files.svg);

    records.push({
      dir,
      folderName,
      category,
      templateName,
      slug,
      files,
      seo: fs.existsSync(files.seo) ? parseSeoTxt(files.seo) : null,
      patternWidth: width,
      patternHeight: height
    });
  }

  return records;
};

const uploadAndBuildTemplates = async () => {
  const records = scanTemplates();
  const client = dryRun ? null : s3Client();
  const imported: ImportedTemplate[] = [];

  for (const record of records) {
    const baseKey = `${S3_PREFIX}/${record.slug}`;
    const thumbnailKey = `${baseKey}/preview.png`;
    const glbKey = `${baseKey}/model.glb`;
    const svgKey = `${baseKey}/pattern.svg`;
    const projectKey = `${baseKey}/project.zprj`;

    const thumbnailUrl = dryRun ? buildPublicUrl(thumbnailKey) : await uploadFile(client!, record.files.preview, thumbnailKey);
    const glbUrl = dryRun ? buildPublicUrl(glbKey) : await uploadFile(client!, record.files.glb, glbKey);
    const svgUrl = dryRun ? buildPublicUrl(svgKey) : await uploadFile(client!, record.files.svg, svgKey);
    const projectUrl = dryRun ? buildPublicUrl(projectKey) : await uploadFile(client!, record.files.project, projectKey);

    const description =
      record.seo?.description ||
      `${record.templateName} is built for online design, template editing, and downloadable fashion resource workflows.`;

    imported.push({
      folderName: record.folderName,
      templateName: record.templateName,
      slug: record.slug,
      category: record.category,
      thumbnailUrl,
      glbUrl,
      svgUrl,
      projectUrl,
      seoTitle: record.seo?.title || `${record.templateName} Online Design & Download`,
      seoDescription: record.seo?.description || description,
      seoKeywords: record.seo?.keywords?.length
        ? record.seo.keywords
        : [...record.category.keywords, 'online design', 'template download', '3D mockup'],
      description,
      patternWidth: record.patternWidth,
      patternHeight: record.patternHeight
    });
  }

  return imported;
};

const upsertData = async (templates: ImportedTemplate[]) => {
  const categories = new Map<string, CategoryConfig>();
  for (const template of templates) {
    categories.set(template.category.slug, template.category);
  }

  for (const category of categories.values()) {
    const firstTemplate = templates.find((item) => item.category.slug === category.slug);
    await Category.findOneAndUpdate(
      { slug: category.slug },
      {
        $set: {
          name: category.label,
          slug: category.slug,
          description: category.description,
          thumbnail: firstTemplate?.thumbnailUrl || '',
          seo: {
            title: category.seoTitle,
            description: category.seoDescription,
            image: firstTemplate?.thumbnailUrl || '',
            keywords: category.keywords
          },
          isActive: true
        },
        $setOnInsert: {
          sortOrder: 0
        }
      },
      { upsert: true, new: true }
    );
  }

  let sortOrder = 1;
  for (const template of templates) {
    await Template.findOneAndUpdate(
      { slug: template.slug },
      {
        $set: {
          name: template.templateName,
          slug: template.slug,
          description: template.description,
          category: template.category.slug,
          subcategory: '',
          thumbnail: template.thumbnailUrl,
          images: [template.thumbnailUrl],
          model3D: { glb: template.glbUrl, textures: [] },
          pattern2D: {
            svg: template.svgUrl,
            pieces: [],
            width: template.patternWidth,
            height: template.patternHeight
          },
          mdContent: template.projectUrl,
          featureList: buildFeatureList(template.category.label),
          specifications: buildSpecifications(template.patternWidth, template.patternHeight),
          seo: {
            title: template.seoTitle,
            description: template.seoDescription,
            keywords: template.seoKeywords
          },
          tags: [...template.seoKeywords.slice(0, 8), template.category.slug].filter(Boolean),
          isPro: false,
          isNewTemplate: true,
          isActive: true,
          sortOrder
        }
      },
      { upsert: true, new: true }
    );
    sortOrder += 1;
  }
};

const writeManifest = (templates: ImportedTemplate[]) => {
  const outputPath = path.resolve(SCRIPT_DIR, '../imported-templates.manifest.json');
  fs.writeFileSync(outputPath, JSON.stringify(templates, null, 2), 'utf-8');
  return outputPath;
};

const main = async () => {
  ensureEnv();

  if (!fs.existsSync(ROOT_DIR)) {
    throw new Error(`Source directory not found: ${ROOT_DIR}`);
  }

  const templates = await uploadAndBuildTemplates();
  const manifestPath = writeManifest(templates);

  if (dryRun) {
    console.log(`Dry run completed. Generated ${templates.length} template payloads.`);
    console.log(`Manifest: ${manifestPath}`);
    return;
  }

  await mongoose.connect(MONGODB_URI);
  try {
    await upsertData(templates);
    console.log(`Imported ${templates.length} templates.`);
    console.log(`Manifest: ${manifestPath}`);
  } finally {
    await mongoose.disconnect();
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

import 'dotenv/config';

import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

import { Material } from '../src/models/Material';

type MaterialType =
  | 'cotton'
  | 'silk'
  | 'denim'
  | 'knit'
  | 'leather'
  | 'linen'
  | 'polyester'
  | 'wool'
  | 'synthetic'
  | 'other';

type ParsedMaterial = {
  id: string;
  name: string;
  rawType: string;
  garments: string[];
  properties: Record<string, number | string>;
};

const MATERIAL_DOC_PATH = path.resolve(process.cwd(), '../../seo/fbr-materials-by-category.md');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cloz_design';
const SOURCE_TAG = 'source:seo/fbr-materials-by-category.md';
const PRESET_TAG = 'fbr-preset';

const TYPE_MAP: Record<string, MaterialType> = {
  cotton: 'cotton',
  silk: 'silk',
  denim: 'denim',
  knit: 'knit',
  leather: 'leather',
  linen: 'linen',
  polyester: 'polyester',
  wool: 'wool',
  synthetic: 'synthetic',
  other: 'other'
};

const THUMBNAIL_COLORS: Record<string, [string, string]> = {
  cotton: ['#f3ddc8', '#d8b79b'],
  silk: ['#f7efe8', '#d6c1b4'],
  denim: ['#5b7fa5', '#284c73'],
  knit: ['#c9b89f', '#85715b'],
  leather: ['#7a5437', '#2f2118'],
  linen: ['#ded3ba', '#b9aa8c'],
  polyester: ['#a6c6d8', '#5c879e'],
  wool: ['#8f8376', '#554d46'],
  synthetic: ['#b9c7d8', '#6f8099'],
  other: ['#d2d2d2', '#8c8c8c']
};

const htmlDecode = (value: string) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const stripCode = (value: string) => value.trim().replace(/^`|`$/g, '').trim();

const parseProperties = (value: string) => {
  const properties: Record<string, number | string> = {};
  for (const part of stripCode(value).split(',')) {
    const [rawKey, ...rawValueParts] = part.split(':');
    const key = rawKey?.trim();
    const rawValue = rawValueParts.join(':').trim();
    if (!key || !rawValue) continue;
    const numericValue = Number(rawValue);
    properties[key] = Number.isFinite(numericValue) ? numericValue : rawValue;
  }
  return properties;
};

const normalizeType = (rawType: string): MaterialType => {
  const firstType = rawType.toLowerCase().split('/')[0]?.trim() || 'other';
  return TYPE_MAP[firstType] || 'other';
};

const generateThumbnail = (material: ParsedMaterial, type: MaterialType) => {
  const [from, to] = THUMBNAIL_COLORS[type] || THUMBNAIL_COLORS.other;
  const title = material.name.replace(/[<>&"]/g, '');
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
    <pattern id="weave" width="18" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 9H18M9 0V18" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
      <path d="M0 0H18M0 18H18M0 0V18M18 0V18" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="320" height="320" rx="34" fill="url(#g)"/>
  <rect width="320" height="320" rx="34" fill="url(#weave)" opacity="0.72"/>
  <circle cx="250" cy="72" r="42" fill="rgba(255,255,255,0.18)"/>
  <text x="28" y="242" fill="rgba(255,255,255,0.92)" font-family="Arial, sans-serif" font-size="24" font-weight="700">${title.slice(0, 18)}</text>
  <text x="28" y="276" fill="rgba(255,255,255,0.72)" font-family="Arial, sans-serif" font-size="18">${material.id}</text>
</svg>`.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const parseMaterialsFromDocument = () => {
  const markdown = fs.readFileSync(MATERIAL_DOC_PATH, 'utf8');
  const lines = markdown.split(/\r?\n/);
  const materials: ParsedMaterial[] = [];

  for (const line of lines) {
    if (!line.startsWith('| `')) continue;
    const columns = line.split('|').slice(1, -1).map((column) => htmlDecode(column.trim()));
    if (columns.length < 5) continue;
    const [rawId, name, rawType, garments, rawProperties] = columns;
    const id = stripCode(rawId);
    if (!id) continue;

    materials.push({
      id,
      name: name.trim(),
      rawType: rawType.trim(),
      garments: garments.split('、').map((item) => item.trim()).filter(Boolean),
      properties: parseProperties(rawProperties)
    });
  }

  return materials;
};

const toMaterialDocument = (material: ParsedMaterial, sortOrder: number) => {
  const type = normalizeType(material.rawType);
  const transparency = Number(material.properties.transparency ?? 0);
  const opacity = Number(material.properties.opacity ?? 1 - transparency);
  const tags = [
    PRESET_TAG,
    SOURCE_TAG,
    `material-id:${material.id}`,
    `raw-type:${material.rawType}`,
    ...material.garments.map((item) => `garment:${item}`)
  ];

  return {
    name: material.name,
    type,
    description: `FBR preset imported from ${SOURCE_TAG}. Common garments: ${material.garments.join(', ') || 'general apparel'}.`,
    thumbnail: generateThumbnail(material, type),
    textureMaps: {
      DIFF: '',
      BUMP: '',
      NM: '',
      SPEC: ''
    },
    pbrMaps: {
      albedo: '',
      normal: '',
      roughness: '',
      metallic: '',
      ao: '',
      displacement: ''
    },
    properties: {
      baseColor: String(material.properties.baseColor || '#ffffff'),
      roughness: Number(material.properties.roughness ?? 0.82),
      metalness: Number(material.properties.metalness ?? 0),
      specularIntensity: Number(material.properties.specularIntensity ?? 0.22),
      drape: Number(material.properties.drape ?? 0.5),
      sheen: Number(material.properties.sheen ?? 0.35),
      sheenRoughness: Number(material.properties.sheenRoughness ?? 0.72),
      thickness: Number(material.properties.thickness ?? 0.5),
      stretch: Number(material.properties.stretch ?? 0),
      transparency,
      opacity,
      clearcoat: Number(material.properties.clearcoat ?? 0),
      clearcoatRoughness: Number(material.properties.clearcoatRoughness ?? 0.45),
      normalScale: Number(material.properties.normalScale ?? 0.25),
      bumpScale: Number(material.properties.bumpScale ?? 0.025),
      displacementScale: Number(material.properties.displacementScale ?? 0),
      aoIntensity: Number(material.properties.aoIntensity ?? 0.55),
      transmission: Number(material.properties.transmission ?? 0),
      envMapIntensity: Number(material.properties.envMapIntensity ?? 1)
    },
    colors: [],
    tags,
    isPro: false,
    isActive: true,
    sortOrder
  };
};

const importMaterials = async () => {
  const materials = parseMaterialsFromDocument();
  if (!materials.length) {
    throw new Error(`No material rows found in ${MATERIAL_DOC_PATH}`);
  }

  await mongoose.connect(MONGODB_URI);

  let created = 0;
  let updated = 0;

  for (const [index, material] of materials.entries()) {
    const document = toMaterialDocument(material, index + 1);
    const existing = await Material.findOne({
      $or: [
        { tags: `material-id:${material.id}` },
        { name: material.name }
      ]
    });

    if (existing) {
      existing.set({
        ...document,
        thumbnail: existing.thumbnail || document.thumbnail,
        textureMaps: {
          DIFF: existing.textureMaps?.DIFF || document.textureMaps.DIFF,
          BUMP: existing.textureMaps?.BUMP || document.textureMaps.BUMP,
          NM: existing.textureMaps?.NM || document.textureMaps.NM,
          SPEC: existing.textureMaps?.SPEC || document.textureMaps.SPEC
        },
        pbrMaps: {
          albedo: existing.pbrMaps?.albedo || document.pbrMaps.albedo,
          normal: existing.pbrMaps?.normal || document.pbrMaps.normal,
          roughness: existing.pbrMaps?.roughness || document.pbrMaps.roughness,
          metallic: existing.pbrMaps?.metallic || document.pbrMaps.metallic,
          ao: existing.pbrMaps?.ao || document.pbrMaps.ao,
          displacement: existing.pbrMaps?.displacement || document.pbrMaps.displacement
        }
      });
      await existing.save();
      updated += 1;
    } else {
      await Material.create(document);
      created += 1;
    }
  }

  console.log(`Imported FBR materials: ${created} created, ${updated} updated, ${materials.length} total.`);
};

importMaterials()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

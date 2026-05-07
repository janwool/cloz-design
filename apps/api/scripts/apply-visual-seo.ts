import 'dotenv/config';

import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

import { Template } from '../src/models/Template';

type VisualSeoDraft = {
  slug: string;
  category: string;
  confidence: 'high' | 'medium' | 'low';
  observedType: string;
  visualFeatures: string[];
  suggestedTitle: string;
  suggestedDescription: string;
  suggestedKeywords: string[];
  suggestedTags: string[];
  suggestedH1?: string;
  canonicalUrl?: string;
};

const ROOT_DIR = path.resolve(__dirname, '../../..');
const DEFAULT_DRAFT_PATH = path.join(ROOT_DIR, 'exports/mockup-visual-seo-full-draft-2026-04-19.json');
const MONGODB_URI = process.env.MONGODB_URI || '';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const applyAll = args.includes('--apply-all');
const applyMedium = args.includes('--include-medium');
const applyLow = args.includes('--include-low');

const getArgValue = (flag: string) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};

const filePath = path.resolve(getArgValue('--file') || DEFAULT_DRAFT_PATH);

const isConfidenceAllowed = (confidence: VisualSeoDraft['confidence']) => {
  if (applyAll) return true;
  if (confidence === 'high') return true;
  if (confidence === 'medium') return applyMedium;
  return applyLow;
};

const ensureEnv = () => {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Draft file not found: ${filePath}`);
  }
  if (!dryRun && !MONGODB_URI) {
    throw new Error('Missing required environment variable: MONGODB_URI');
  }
};

const normalizeTextList = (values: string[]) =>
  [...new Set(values.map((value) => value.trim()).filter(Boolean))];

const loadDraft = (): VisualSeoDraft[] => {
  const raw = fs.readFileSync(filePath, 'utf8');
  const rows = JSON.parse(raw) as VisualSeoDraft[];
  if (!Array.isArray(rows)) {
    throw new Error(`Draft file is not an array: ${filePath}`);
  }
  return rows;
};

const buildUpdate = (entry: VisualSeoDraft) => ({
  description: entry.suggestedDescription.trim(),
  tags: normalizeTextList(entry.suggestedTags),
  seo: {
    title: entry.suggestedTitle.trim(),
    description: entry.suggestedDescription.trim(),
    keywords: normalizeTextList(entry.suggestedKeywords)
  }
});

const previewRows = (entries: VisualSeoDraft[]) => {
  const preview = entries.slice(0, 8).map((entry) => ({
    slug: entry.slug,
    confidence: entry.confidence,
    title: entry.suggestedTitle,
    keywords: entry.suggestedKeywords.slice(0, 4)
  }));
  console.log(JSON.stringify(preview, null, 2));
};

const run = async () => {
  ensureEnv();
  const rows = loadDraft();
  const filtered = rows.filter((entry) => isConfidenceAllowed(entry.confidence));

  const stats = filtered.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.confidence] = (acc[entry.confidence] || 0) + 1;
    return acc;
  }, {});

  console.log(
    JSON.stringify(
      {
        filePath,
        dryRun,
        applyAll,
        includeMedium: applyMedium,
        includeLow: applyLow,
        totalRows: rows.length,
        selectedRows: filtered.length,
        stats
      },
      null,
      2
    )
  );

  if (dryRun) {
    previewRows(filtered);
    return;
  }

  await mongoose.connect(MONGODB_URI);

  try {
    let matched = 0;

    for (const entry of filtered) {
      const update = buildUpdate(entry);
      const result = await Template.updateOne({ slug: entry.slug }, { $set: update });
      if (result.matchedCount) {
        matched += 1;
      } else {
        console.warn(`No template found for slug: ${entry.slug}`);
      }
    }

    console.log(
      JSON.stringify(
        {
          updatedRows: matched,
          requestedRows: filtered.length
        },
        null,
        2
      )
    );
  } finally {
    await mongoose.disconnect();
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

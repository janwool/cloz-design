import 'dotenv/config';

import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

import { Template } from '../src/models/Template';

const ROOT_DIR = path.resolve(__dirname, '../../..');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');
const MONGODB_URI = process.env.MONGODB_URI || '';

const ensureEnv = () => {
  if (!MONGODB_URI) {
    throw new Error('Missing required environment variable: MONGODB_URI');
  }
};

const ensureDir = (target: string) => {
  fs.mkdirSync(target, { recursive: true });
};

const today = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const run = async () => {
  ensureEnv();
  ensureDir(EXPORTS_DIR);

  await mongoose.connect(MONGODB_URI);

  try {
    const templates = await Template.find({})
      .sort({ sortOrder: 1, createdAt: -1 })
      .select('-__v')
      .lean();

    const outputPath = path.join(EXPORTS_DIR, `production-mockups-full-${today()}.json`);
    fs.writeFileSync(outputPath, JSON.stringify(templates, null, 2), 'utf8');

    console.log(
      JSON.stringify(
        {
          outputPath,
          count: templates.length,
          includesSeoBuilder: true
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

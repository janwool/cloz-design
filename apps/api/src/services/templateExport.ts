import fs from 'fs';
import path from 'path';

import { Template } from '../models/Template';

const ROOT_DIR = path.resolve(__dirname, '../../..');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');

const today = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const syncTemplateExportSnapshot = async () => {
  fs.mkdirSync(EXPORTS_DIR, { recursive: true });

  const templates = await Template.find({})
    .sort({ sortOrder: 1, createdAt: -1 })
    .select('-__v')
    .lean();

  const datedOutputPath = path.join(EXPORTS_DIR, `production-mockups-full-${today()}.json`);
  const latestOutputPath = path.join(EXPORTS_DIR, 'production-mockups-full-latest.json');
  const payload = JSON.stringify(templates, null, 2);

  fs.writeFileSync(datedOutputPath, payload, 'utf8');
  fs.writeFileSync(latestOutputPath, payload, 'utf8');

  return {
    count: templates.length,
    datedOutputPath,
    latestOutputPath
  };
};

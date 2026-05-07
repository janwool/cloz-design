import { Router } from 'express';
import fs from 'fs/promises';
import multer from 'multer';
import os from 'os';
import path from 'path';
import { authenticate, adminOnly, AuthRequest } from '../middleware/auth';
import { storeUploadedFile } from '../services/fileStorage';

const router = Router();
const maxFileSize = Number(process.env.MAX_FILE_SIZE || 200 * 1024 * 1024);
const tempUploadDir = path.join(os.tmpdir(), 'cloz-design-upload');

const upload = multer({
  storage: multer.diskStorage({
    destination: async (_req, _file, cb) => {
      try {
        await fs.mkdir(tempUploadDir, { recursive: true });
        cb(null, tempUploadDir);
      } catch (error) {
        cb(error as Error, tempUploadDir);
      }
    },
    filename: (_req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      cb(null, `${unique}${path.extname(file.originalname).toLowerCase()}`);
    }
  }),
  limits: { fileSize: maxFileSize },
  fileFilter: (req, file, cb) => {
    const allowed = ['.glb', '.obj', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error(`不支持的文件类型: ${ext}`));
  }
});

const getRequestedSubDir = (value: unknown) => {
  if (typeof value !== 'string') return undefined;
  const subDir = value
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/{2,}/g, '/');

  if (!subDir) return undefined;
  if (!/^[a-zA-Z0-9/_-]+$/.test(subDir) || subDir.includes('..')) {
    throw new Error('上传目录不合法');
  }

  return subDir;
};

// 单文件上传
router.post('/single', authenticate as any, adminOnly as any, upload.single('file') as any, async (req: AuthRequest, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: '未收到文件' });
      return;
    }

    const result = await storeUploadedFile(req.file, getRequestedSubDir(req.body?.subDir));
    res.json(result);
  } catch (error: any) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => undefined);
    }
    res.status(500).json({ error: error?.message || '文件上传失败' });
  }
});

export default router;

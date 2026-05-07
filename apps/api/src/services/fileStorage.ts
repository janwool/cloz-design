import fs from 'fs/promises';
import path from 'path';
import { uploadBufferToS3, uploadFileToS3 } from '../config/s3';

export type StorageDriver = 'local' | 's3';

export interface StoredFile {
  key: string;
  url: string;
  filename: string;
  originalname?: string;
  size: number;
  contentType: string;
  storage: StorageDriver;
}

const getUploadDir = () => process.env.UPLOAD_DIR || process.env.UPLOAD_PATH || path.join(process.cwd(), 'uploads');

const getSubDirByExtension = (filename: string) => {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.glb' || ext === '.obj') return 'glb';
  if (ext === '.svg') return 'svg';
  if (ext === '.md') return 'md';
  return 'images';
};

const sanitizeSubDir = (value: string) => value
  .trim()
  .replace(/^\/+|\/+$/g, '')
  .replace(/\/{2,}/g, '/');

const createLocalObjectPath = (filename: string, requestedSubDir?: string) => {
  const subDir = requestedSubDir ? sanitizeSubDir(requestedSubDir) : getSubDirByExtension(filename);
  const ext = path.extname(filename).toLowerCase();
  const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  const basename = `${unique}${ext}`;
  const key = `${subDir}/${basename}`;

  return {
    key,
    subDir,
    basename,
    absolutePath: path.join(getUploadDir(), subDir, basename)
  };
};

const moveUploadedFile = async (source: string, target: string) => {
  try {
    await fs.rename(source, target);
  } catch (error: any) {
    if (error?.code !== 'EXDEV') {
      throw error;
    }
    await fs.copyFile(source, target);
    await fs.unlink(source).catch(() => undefined);
  }
};

export const getStorageDriver = (): StorageDriver => {
  const configured = String(process.env.STORAGE_DRIVER || process.env.FILE_STORAGE || 'auto').toLowerCase();
  if (configured === 'local' || configured === 's3') {
    return configured;
  }
  return process.env.NODE_ENV === 'production' ? 's3' : 'local';
};

export const getLocalUploadDir = () => getUploadDir();

export const isS3StorageEnabled = () => getStorageDriver() === 's3';

export const storeUploadedFile = async (file: Express.Multer.File, requestedSubDir?: string): Promise<StoredFile> => {
  if (getStorageDriver() === 's3') {
    try {
      const result = await uploadFileToS3(file, requestedSubDir);
      return { ...result, storage: 's3' };
    } finally {
      if (file.path) {
        await fs.unlink(file.path).catch(() => undefined);
      }
    }
  }

  if (!file.path) {
    throw new Error('Uploaded file path is missing');
  }

  const contentType = file.mimetype || 'application/octet-stream';
  const local = createLocalObjectPath(file.originalname, requestedSubDir);
  await fs.mkdir(path.dirname(local.absolutePath), { recursive: true });
  await moveUploadedFile(file.path, local.absolutePath);

  return {
    key: local.key,
    url: `/uploads/${local.key}`,
    filename: local.basename,
    originalname: file.originalname,
    size: file.size,
    contentType,
    storage: 'local'
  };
};

export const storeUploadedBuffer = async (file: Express.Multer.File, requestedSubDir?: string): Promise<StoredFile> => {
  if (getStorageDriver() === 's3') {
    const result = await uploadBufferToS3(file, requestedSubDir);
    return { ...result, storage: 's3' };
  }

  if (!file.buffer) {
    throw new Error('Uploaded file buffer is missing');
  }

  const contentType = file.mimetype || 'application/octet-stream';
  const local = createLocalObjectPath(file.originalname, requestedSubDir);
  await fs.mkdir(path.dirname(local.absolutePath), { recursive: true });
  await fs.writeFile(local.absolutePath, file.buffer);

  return {
    key: local.key,
    url: `/uploads/${local.key}`,
    filename: local.basename,
    originalname: file.originalname,
    size: file.size,
    contentType,
    storage: 'local'
  };
};

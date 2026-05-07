import fs from 'fs';
import path from 'path';

type S3Sdk = {
  S3Client: new (config: Record<string, unknown>) => {
    send: (command: unknown) => Promise<unknown>;
  };
  PutObjectCommand: new (input: Record<string, unknown>) => unknown;
  getSignedUrl: (client: unknown, command: unknown, options: { expiresIn: number }) => Promise<string>;
};

let s3Client: { send: (command: unknown) => Promise<unknown> } | null = null;
let cachedConfigKey = '';
let cachedSdk: S3Sdk | null = null;

const loadS3Sdk = (): S3Sdk => {
  if (cachedSdk) {
    return cachedSdk;
  }

  try {
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3') as {
      S3Client: S3Sdk['S3Client'];
      PutObjectCommand: S3Sdk['PutObjectCommand'];
    };
    const { getSignedUrl } = require('@aws-sdk/s3-request-presigner') as {
      getSignedUrl: S3Sdk['getSignedUrl'];
    };

    cachedSdk = { S3Client, PutObjectCommand, getSignedUrl };
    return cachedSdk;
  } catch (error: any) {
    throw new Error(
      `S3 SDK is not installed correctly: ${error?.message || 'Unknown error'}`
    );
  }
};

const getS3Config = () => ({
  region: process.env.AWS_REGION || '',
  bucket: process.env.AWS_S3_BUCKET || '',
  endpoint: process.env.AWS_S3_ENDPOINT || '',
  publicBaseUrl: process.env.AWS_S3_PUBLIC_BASE_URL || ''
});

export const getMissingS3Config = () => {
  const { region, bucket } = getS3Config();
  const missing: string[] = [];
  if (!region) missing.push('AWS_REGION');
  if (!bucket) missing.push('AWS_S3_BUCKET');
  return missing;
};

const getClient = () => {
  const { region, endpoint } = getS3Config();
  const missing = getMissingS3Config();
  if (missing.length) {
    throw new Error(`Missing S3 configuration: ${missing.join(', ')}`);
  }

  const { S3Client } = loadS3Sdk();
  const configKey = `${region}|${endpoint}`;
  if (!s3Client || cachedConfigKey !== configKey) {
    s3Client = new S3Client({
      region,
      ...(endpoint ? { endpoint, forcePathStyle: true } : {})
    });
    cachedConfigKey = configKey;
  }

  return s3Client;
};

const getSubDirByExtension = (filename: string) => {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.glb' || ext === '.obj') return 'glb';
  if (ext === '.svg') return 'svg';
  if (ext === '.md') return 'md';
  return 'images';
};

const buildPublicUrl = (key: string) => {
  const { publicBaseUrl, endpoint, bucket, region } = getS3Config();
  if (publicBaseUrl) {
    return `${publicBaseUrl.replace(/\/$/, '')}/${key}`;
  }

  if (endpoint) {
    return `${endpoint.replace(/\/$/, '')}/${bucket}/${key}`;
  }

  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
};

const sanitizeSubDir = (value: string) => value
  .trim()
  .replace(/^\/+|\/+$/g, '')
  .replace(/\/{2,}/g, '/');

const createObjectKey = (filename: string, requestedSubDir?: string) => {
  const subDir = requestedSubDir ? sanitizeSubDir(requestedSubDir) : getSubDirByExtension(filename);
  const ext = path.extname(filename).toLowerCase();
  const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;

  return {
    key: `${subDir}/${unique}${ext}`,
    subDir,
    ext
  };
};

export const uploadBufferToS3 = async (file: Express.Multer.File, requestedSubDir?: string) => {
  const client = getClient();
  const { PutObjectCommand } = loadS3Sdk();
  const { bucket } = getS3Config();
  const { key, subDir } = createObjectKey(file.originalname, requestedSubDir);
  const contentType = file.mimetype || 'application/octet-stream';

  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: file.buffer,
    ContentType: contentType,
    CacheControl: subDir === 'md' ? 'no-cache' : 'public, max-age=31536000, immutable'
  }));

  return {
    key,
    url: buildPublicUrl(key),
    filename: path.basename(key),
    originalname: file.originalname,
    size: file.size,
    contentType
  };
};

export const uploadGeneratedBufferToS3 = async (input: {
  buffer: Buffer;
  filename: string;
  contentType: string;
  subDir?: string;
}) => {
  const client = getClient();
  const { PutObjectCommand } = loadS3Sdk();
  const { bucket } = getS3Config();
  const { key, subDir } = createObjectKey(input.filename, input.subDir);

  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: input.buffer,
    ContentType: input.contentType || 'application/octet-stream',
    CacheControl: subDir === 'md' ? 'no-cache' : 'public, max-age=31536000, immutable'
  }));

  return {
    key,
    url: buildPublicUrl(key),
    filename: path.basename(key),
    size: input.buffer.byteLength,
    contentType: input.contentType || 'application/octet-stream'
  };
};

export const uploadFileToS3 = async (file: Express.Multer.File, requestedSubDir?: string) => {
  if (!file.path) {
    throw new Error('Uploaded file path is missing');
  }

  const client = getClient();
  const { PutObjectCommand } = loadS3Sdk();
  const { bucket } = getS3Config();
  const { key, subDir } = createObjectKey(file.originalname, requestedSubDir);
  const contentType = file.mimetype || 'application/octet-stream';

  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: fs.createReadStream(file.path),
    ContentType: contentType,
    CacheControl: subDir === 'md' ? 'no-cache' : 'public, max-age=31536000, immutable'
  }));

  return {
    key,
    url: buildPublicUrl(key),
    filename: path.basename(key),
    originalname: file.originalname,
    size: file.size,
    contentType
  };
};

export const createPresignedUpload = async (filename: string, contentType: string, requestedSubDir?: string) => {
  const client = getClient();
  const { PutObjectCommand, getSignedUrl } = loadS3Sdk();
  const { bucket } = getS3Config();
  const { key, subDir } = createObjectKey(filename, requestedSubDir);
  const resolvedContentType = contentType || 'application/octet-stream';
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: resolvedContentType,
    CacheControl: subDir === 'md' ? 'no-cache' : 'public, max-age=31536000, immutable'
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });

  return {
    key,
    url: buildPublicUrl(key),
    uploadUrl,
    contentType: resolvedContentType
  };
};

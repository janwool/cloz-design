import { Router } from 'express';
import path from 'path';
import { createPresignedUpload, getMissingS3Config } from '../config/s3';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';
import { TryOnJob } from '../models/TryOnJob';
import { queueTryOnJob } from '../services/tryOn';
import { getTryOnProviderDiagnostics } from '../services/tryOn/providers';
import { isS3StorageEnabled } from '../services/fileStorage';

const router = Router();
const acceptedImageExtensions = ['.png', '.jpg', '.jpeg', '.webp'];

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { projectId, status } = req.query;
    const query: Record<string, unknown> = { userId: req.user._id };

    if (typeof projectId === 'string' && projectId) {
      query.projectId = projectId;
    }
    if (typeof status === 'string' && status) {
      query.status = status;
    }

    const jobs = await TryOnJob.find(query)
      .sort({ createdAt: -1 })
      .populate('projectId', 'name templateId thumbnail')
      .lean();

    res.json({ jobs });
  } catch (error) {
    next(error);
  }
});

router.get('/config/diagnostics', authenticate, async (_req: AuthRequest, res, next) => {
  try {
    res.json({
      diagnostics: getTryOnProviderDiagnostics()
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:jobId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const job = await TryOnJob.findOne({
      _id: req.params.jobId,
      userId: req.user._id
    }).populate('projectId', 'name templateId thumbnail');

    if (!job) {
      throw new AppError('Try-on job not found', 404);
    }

    res.json({ job });
  } catch (error) {
    next(error);
  }
});

router.post('/:jobId/retry', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const job = await TryOnJob.findOne({
      _id: req.params.jobId,
      userId: req.user._id
    });

    if (!job) {
      throw new AppError('Try-on job not found', 404);
    }
    if (!['failed', 'completed'].includes(job.status)) {
      throw new AppError('Only failed or completed jobs can be retried', 400);
    }

    job.status = 'queued';
    job.errorMessage = undefined;
    job.resultImageUrl = undefined;
    job.resultThumbnailUrl = undefined;
    job.providerJobId = undefined;
    await job.save();

    await queueTryOnJob(String(job._id));

    res.json({ job });
  } catch (error) {
    next(error);
  }
});

router.post('/presign-model', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { filename, contentType } = req.body;
    const missingS3Config = getMissingS3Config();

    if (!filename || typeof filename !== 'string') {
      throw new AppError('Filename is required', 400);
    }

    const extension = path.extname(filename).toLowerCase();
    if (!acceptedImageExtensions.includes(extension)) {
      throw new AppError(`Unsupported model image type: ${extension}`, 400);
    }

    if (!isS3StorageEnabled()) {
      throw new AppError('Direct upload is only available when S3 storage is enabled', 501);
    }

    if (missingS3Config.length) {
      throw new AppError(`Direct S3 upload is not configured. Missing: ${missingS3Config.join(', ')}`, 503);
    }

    const upload = await createPresignedUpload(
      filename,
      typeof contentType === 'string' ? contentType : 'application/octet-stream',
      'tryon/models'
    );

    res.json(upload);
  } catch (error) {
    next(error);
  }
});

export default router;

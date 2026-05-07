import { TryOnJob } from '../../models/TryOnJob';
import { getTryOnProvider } from './providers';
import { uploadGeneratedBufferToS3 } from '../../config/s3';

const buildPrompt = (category: string, fit?: string) => {
  const fitPhrase = fit ? `${fit} fit` : 'standard fit';
  return `Place the selected ${category} garment onto the uploaded model photo with a ${fitPhrase} silhouette while keeping the garment proportions realistic.`;
};

const processTryOnJob = async (jobId: string) => {
  const job = await TryOnJob.findById(jobId);
  if (!job || job.status !== 'queued') {
    return;
  }

  const prompt = buildPrompt(job.category, job.fit);
  job.status = 'processing';
  job.prompt = prompt;
  await job.save();

  try {
    const { provider, name } = getTryOnProvider();
    const result = await provider.run({
      garmentImageUrl: job.garmentImageUrl,
      modelImageUrl: job.modelImageUrl,
      category: job.category,
      fit: job.fit,
      prompt
    });

    job.provider = name;
    job.providerJobId = result.providerJobId;

    if (result.status === 'completed' && result.resultImageData) {
      const mimeType = result.resultImageMimeType || 'image/png';
      const extension = mimeType.includes('jpeg') ? 'jpg' : mimeType.split('/')[1] || 'png';
      const uploaded = await uploadGeneratedBufferToS3({
        buffer: result.resultImageData,
        filename: `try-on-result.${extension}`,
        contentType: mimeType,
        subDir: 'tryon/results'
      });
      result.resultImageUrl = uploaded.url;
      result.resultThumbnailUrl = uploaded.url;
    }

    if (result.status === 'completed' && result.resultImageUrl) {
      job.status = 'completed';
      job.resultImageUrl = result.resultImageUrl;
      job.resultThumbnailUrl = result.resultThumbnailUrl || result.resultImageUrl;
      job.errorMessage = undefined;
    } else {
      job.status = 'failed';
      job.errorMessage = result.errorMessage || 'Try-on provider did not return a result image.';
    }
  } catch (error: any) {
    job.status = 'failed';
    job.errorMessage = error?.message || 'Try-on job failed';
  }

  await job.save();
};

export const queueTryOnJob = async (jobId: string) => {
  setTimeout(() => {
    processTryOnJob(jobId).catch((error) => {
      console.error('Failed to process try-on job:', error);
    });
  }, 0);
};

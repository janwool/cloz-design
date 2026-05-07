import { TryOnProvider, TryOnProviderDiagnostics, TryOnProviderInput, TryOnProviderResult } from './base';

const getRequiredEnv = (key: string) => {
  const value = (process.env[key] || '').trim();
  if (!value) {
    throw new Error(`Missing ${key} configuration`);
  }
  return value;
};

const getOptionalEnv = (key: string) => (process.env[key] || '').trim();

const getValueByPath = (input: Record<string, any>, path: string) => {
  return path.split('.').reduce<any>((accumulator, segment) => {
    if (accumulator == null) return undefined;
    return accumulator[segment];
  }, input);
};

export class HttpTryOnProvider implements TryOnProvider {
  async run(input: TryOnProviderInput): Promise<TryOnProviderResult> {
    const endpoint = getRequiredEnv('TRY_ON_HTTP_ENDPOINT');
    const authHeader = (process.env.TRY_ON_HTTP_AUTH_HEADER || 'Authorization').trim();
    const authToken = (process.env.TRY_ON_HTTP_AUTH_TOKEN || '').trim();
    const resultImagePath = (process.env.TRY_ON_HTTP_RESULT_IMAGE_PATH || 'resultImageUrl').trim();
    const resultThumbPath = (process.env.TRY_ON_HTTP_RESULT_THUMB_PATH || '').trim();
    const statusPath = (process.env.TRY_ON_HTTP_STATUS_PATH || 'status').trim();
    const errorPath = (process.env.TRY_ON_HTTP_ERROR_PATH || 'error').trim();
    const providerJobIdPath = (process.env.TRY_ON_HTTP_JOB_ID_PATH || 'jobId').trim();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    if (authToken) {
      headers[authHeader] = authHeader.toLowerCase() === 'authorization'
        ? `Bearer ${authToken}`
        : authToken;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        garmentImageUrl: input.garmentImageUrl,
        modelImageUrl: input.modelImageUrl,
        category: input.category,
        fit: input.fit,
        prompt: input.prompt
      })
    });

    const rawPayload = await response.json().catch(() => ({}));
    const payload = (rawPayload && typeof rawPayload === 'object'
      ? rawPayload
      : {}) as Record<string, any>;
    if (!response.ok) {
      return {
        status: 'failed',
        errorMessage: String(getValueByPath(payload, errorPath) || `HTTP ${response.status}`)
      };
    }

    const remoteStatus = String(getValueByPath(payload, statusPath) || 'completed').toLowerCase();
    const resultImageUrl = getValueByPath(payload, resultImagePath);
    const resultThumbnailUrl = resultThumbPath ? getValueByPath(payload, resultThumbPath) : resultImageUrl;
    const providerJobId = getValueByPath(payload, providerJobIdPath);

    if (remoteStatus === 'failed') {
      return {
        status: 'failed',
        providerJobId: providerJobId ? String(providerJobId) : undefined,
        errorMessage: String(getValueByPath(payload, errorPath) || 'Remote try-on provider failed')
      };
    }

    if (!resultImageUrl) {
      return {
        status: 'failed',
        providerJobId: providerJobId ? String(providerJobId) : undefined,
        errorMessage: `Missing result image at path: ${resultImagePath}`
      };
    }

    return {
      status: 'completed',
      resultImageUrl: String(resultImageUrl),
      resultThumbnailUrl: resultThumbnailUrl ? String(resultThumbnailUrl) : String(resultImageUrl),
      providerJobId: providerJobId ? String(providerJobId) : undefined
    };
  }
}

export const getHttpTryOnDiagnostics = (): TryOnProviderDiagnostics => {
  const endpoint = getOptionalEnv('TRY_ON_HTTP_ENDPOINT');
  const authHeader = getOptionalEnv('TRY_ON_HTTP_AUTH_HEADER') || 'Authorization';
  const authToken = getOptionalEnv('TRY_ON_HTTP_AUTH_TOKEN');
  const missing: string[] = [];

  if (!endpoint) missing.push('TRY_ON_HTTP_ENDPOINT');

  return {
    provider: 'http',
    ready: missing.length === 0,
    endpoint,
    authConfigured: Boolean(authToken),
    mappings: {
      status: getOptionalEnv('TRY_ON_HTTP_STATUS_PATH') || 'status',
      resultImage: getOptionalEnv('TRY_ON_HTTP_RESULT_IMAGE_PATH') || 'resultImageUrl',
      resultThumbnail: getOptionalEnv('TRY_ON_HTTP_RESULT_THUMB_PATH') || 'resultImageUrl',
      error: getOptionalEnv('TRY_ON_HTTP_ERROR_PATH') || 'error',
      jobId: getOptionalEnv('TRY_ON_HTTP_JOB_ID_PATH') || 'jobId',
      authHeader
    },
    missing
  };
};

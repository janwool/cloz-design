import { TryOnProvider, TryOnProviderDiagnostics, TryOnProviderInput, TryOnProviderResult } from './base';

const getEnv = (key: string, fallback = '') => (process.env[key] || fallback).trim();

const fetchImageAsInlineData = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch source image: ${url}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const mimeType = response.headers.get('content-type') || 'image/png';

  return {
    inlineData: {
      mimeType,
      data: buffer.toString('base64')
    }
  };
};

const extractImagePart = (payload: Record<string, any>) => {
  const candidates = Array.isArray(payload.candidates) ? payload.candidates : [];
  for (const candidate of candidates) {
    const parts = candidate?.content?.parts;
    if (!Array.isArray(parts)) continue;
    for (const part of parts) {
      if (part?.inlineData?.data) {
        return part.inlineData;
      }
      if (part?.inline_data?.data) {
        return part.inline_data;
      }
    }
  }
  return null;
};

export class GeminiTryOnProvider implements TryOnProvider {
  async run(input: TryOnProviderInput): Promise<TryOnProviderResult> {
    const apiKey = getEnv('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('Missing GEMINI_API_KEY configuration');
    }

    const model = getEnv('GEMINI_MODEL', 'gemini-2.5-flash-image');
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const prompt = [
      'Use the first image as the human model photo and the second image as the garment reference.',
      'Create a realistic virtual try-on result where the garment is worn by the person in the model photo.',
      'Preserve pose, body proportions, hands, face, and background from the model photo.',
      `Garment category: ${input.category}.`,
      `Fit direction: ${input.fit || 'regular'}.`,
      'Do not create a collage, split layout, flat lay, or side-by-side comparison.',
      'Return one final edited image only.',
      input.prompt
    ].join(' ');

    const [modelImagePart, garmentImagePart] = await Promise.all([
      fetchImageAsInlineData(input.modelImageUrl),
      fetchImageAsInlineData(input.garmentImageUrl)
    ]);

    const response = await fetch(`${endpoint}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            modelImagePart,
            garmentImagePart,
            { text: prompt }
          ]
        }],
        generationConfig: {
          responseModalities: ['Image']
        }
      })
    });

    const rawPayload = await response.json().catch(() => ({}));
    const payload = (rawPayload && typeof rawPayload === 'object' ? rawPayload : {}) as Record<string, any>;
    if (!response.ok) {
      const message = payload.error?.message || `Gemini request failed with HTTP ${response.status}`;
      return {
        status: 'failed',
        errorMessage: String(message)
      };
    }

    const imagePart = extractImagePart(payload);
    if (!imagePart?.data) {
      return {
        status: 'failed',
        errorMessage: 'Gemini did not return an image payload'
      };
    }

    return {
      status: 'completed',
      resultImageData: Buffer.from(String(imagePart.data), 'base64'),
      resultImageMimeType: String(imagePart.mimeType || 'image/png')
    };
  }
}

export const getGeminiTryOnDiagnostics = (): TryOnProviderDiagnostics => {
  const model = getEnv('GEMINI_MODEL', 'gemini-2.5-flash-image');
  const missing: string[] = [];
  if (!getEnv('GEMINI_API_KEY')) {
    missing.push('GEMINI_API_KEY');
  }

  return {
    provider: 'gemini-banana',
    ready: missing.length === 0,
    endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    authConfigured: Boolean(getEnv('GEMINI_API_KEY')),
    mappings: {
      model,
      response: 'candidates[].content.parts[].inlineData'
    },
    missing
  };
};

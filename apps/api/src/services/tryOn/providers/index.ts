import { MockTryOnProvider, getMockTryOnDiagnostics } from './mock';
import { TryOnProvider, TryOnProviderDiagnostics } from './base';
import { HttpTryOnProvider, getHttpTryOnDiagnostics } from './http';
import { GeminiTryOnProvider, getGeminiTryOnDiagnostics } from './gemini';

export const getTryOnProvider = (): { provider: TryOnProvider; name: string } => {
  const providerName = (process.env.TRY_ON_PROVIDER || 'mock').trim().toLowerCase();

  switch (providerName) {
    case 'mock':
      return { provider: new MockTryOnProvider(), name: 'mock' };
    case 'http':
      return { provider: new HttpTryOnProvider(), name: 'http' };
    case 'gemini':
    case 'gemini-banana':
      return { provider: new GeminiTryOnProvider(), name: 'gemini-banana' };
    default:
      throw new Error(`Unsupported TRY_ON_PROVIDER: ${providerName}`);
  }
};

export const getTryOnProviderDiagnostics = (): TryOnProviderDiagnostics => {
  const providerName = (process.env.TRY_ON_PROVIDER || 'mock').trim().toLowerCase();

  switch (providerName) {
    case 'mock':
      return getMockTryOnDiagnostics();
    case 'http':
      return getHttpTryOnDiagnostics();
    case 'gemini':
    case 'gemini-banana':
      return getGeminiTryOnDiagnostics();
    default:
      return {
        provider: providerName,
        ready: false,
        missing: ['Unsupported TRY_ON_PROVIDER']
      };
  }
};

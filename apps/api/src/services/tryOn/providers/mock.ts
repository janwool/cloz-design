import { TryOnProvider, TryOnProviderDiagnostics, TryOnProviderInput, TryOnProviderResult } from './base';

export class MockTryOnProvider implements TryOnProvider {
  async run(input: TryOnProviderInput): Promise<TryOnProviderResult> {
    await new Promise((resolve) => setTimeout(resolve, 1200));

    return {
      status: 'completed',
      resultImageUrl: input.garmentImageUrl,
      resultThumbnailUrl: input.garmentImageUrl,
      providerJobId: `mock-${Date.now()}`
    };
  }
}

export const getMockTryOnDiagnostics = (): TryOnProviderDiagnostics => ({
  provider: 'mock',
  ready: true
});

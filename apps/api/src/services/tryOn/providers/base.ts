export interface TryOnProviderInput {
  garmentImageUrl: string;
  modelImageUrl: string;
  category: string;
  fit?: string;
  prompt: string;
}

export interface TryOnProviderResult {
  status: 'completed' | 'failed';
  resultImageUrl?: string;
  resultThumbnailUrl?: string;
  resultImageData?: Buffer;
  resultImageMimeType?: string;
  providerJobId?: string;
  errorMessage?: string;
}

export interface TryOnProvider {
  run(input: TryOnProviderInput): Promise<TryOnProviderResult>;
}

export interface TryOnProviderDiagnostics {
  provider: string;
  ready: boolean;
  endpoint?: string;
  authConfigured?: boolean;
  mappings?: Record<string, string>;
  missing?: string[];
}

const STATIC_SITE_BUILD_HOOK_URL = process.env.STATIC_SITE_BUILD_HOOK_URL || '';
const STATIC_SITE_BUILD_HOOK_TOKEN = process.env.STATIC_SITE_BUILD_HOOK_TOKEN || '';
const STATIC_SITE_BUILD_HOOK_HEADER = process.env.STATIC_SITE_BUILD_HOOK_HEADER || 'Authorization';

type TriggerStaticBuildOptions = {
  reason: string;
  templateId?: string;
  slug?: string;
};

export const triggerStaticSiteBuild = async (options: TriggerStaticBuildOptions) => {
  if (!STATIC_SITE_BUILD_HOOK_URL) {
    return {
      configured: false,
      triggered: false
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (STATIC_SITE_BUILD_HOOK_TOKEN) {
    headers[STATIC_SITE_BUILD_HOOK_HEADER] = STATIC_SITE_BUILD_HOOK_TOKEN;
  }

  const response = await fetch(STATIC_SITE_BUILD_HOOK_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      reason: options.reason,
      templateId: options.templateId || '',
      slug: options.slug || '',
      triggeredAt: new Date().toISOString()
    })
  });

  if (!response.ok) {
    throw new Error(`Static build webhook failed with status ${response.status}`);
  }

  return {
    configured: true,
    triggered: true,
    status: response.status
  };
};
